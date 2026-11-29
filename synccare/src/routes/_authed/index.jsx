import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarPlus, CircleDollarSign, ReceiptText, RefreshCw, TrendingUp, Wallet } from "lucide-react";
import AtendimentoDialog from "@/components/atendimentos/AtendimentoDialog";
import AtendimentoItem from "@/components/atendimentos/AtendimentoItem";
import FiltroTipo from "@/components/dashboard/FiltroTipo";
import GoogleAgendaCard from "@/components/dashboard/GoogleAgendaCard";
import KpiCard from "@/components/dashboard/KpiCard";
import NotasResumo from "@/components/dashboard/NotasResumo";
import PrecisaDeVoce from "@/components/dashboard/PrecisaDeVoce";
import RevenueChart from "@/components/dashboard/RevenueChart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useEventosGoogle from "@/hooks/useEventosGoogle";
import usePainelData from "@/hooks/usePainelData";
import { useAuth } from "@/lib/AuthContext";
import { brl, dataLonga, primeiroNome } from "@/lib/format";
import { addDays, addMonths, dayKey, resumoMes, serieMensal } from "@/lib/metrics";
import calcularPendencias from "@/lib/pendencias";

export const Route = createFileRoute("/_authed/")({
  component: Painel,
  head: () => ({ meta: [{ title: "Painel · Dra. Jéssica" }] }),
});

const variacao = (atual, anterior) => {
  if (!anterior) return null;
  return Math.round(((atual - anterior) / anterior) * 100);
};

function Painel() {
  const { user } = useAuth();
  const { data, loading, reload } = usePainelData();
  const [dialog, setDialog] = useState({ open: false, atendimento: null });
  const [tipo, setTipo] = useState("Todos");

  const agora = useMemo(() => new Date(), []);
  const {
    eventos: eventosGoogle,
    carregando: googleCarregando,
    erro: googleErro,
  } = useEventosGoogle(agora, addDays(agora, 14));

  const painel = useMemo(() => {
    const base = data?.atendimentos || [];
    const lancamentos = data?.lancamentos || [];
    const pacientes = data?.pacientes || [];
    const tipos = [...new Set(base.map((a) => a.tipo_consulta || "Sem tipo"))].sort((a, b) =>
      a.localeCompare(b, "pt-BR")
    );
    const atendimentos =
      tipo === "Todos" ? base : base.filter((a) => (a.tipo_consulta || "Sem tipo") === tipo);

    const hoje = new Date();
    const chaveHoje = dayKey(hoje);
    const chaveMes = chaveHoje.slice(0, 7);
    const chaveAnterior = dayKey(addMonths(hoje, -1)).slice(0, 7);

    const doDia = atendimentos
      .filter((a) => dayKey(a.data_hora) === chaveHoje)
      .sort((a, b) => new Date(a.data_hora) - new Date(b.data_hora));

    const resumo = resumoMes(
      atendimentos.filter((a) => dayKey(a.data_hora).slice(0, 7) === chaveMes),
      lancamentos.filter((l) => dayKey(l.data).slice(0, 7) === chaveMes)
    );
    const anterior = resumoMes(
      atendimentos.filter((a) => dayKey(a.data_hora).slice(0, 7) === chaveAnterior),
      lancamentos.filter((l) => dayKey(l.data).slice(0, 7) === chaveAnterior)
    );

    return {
      hoje,
      doDia,
      doDiaAtivos: doDia.filter((a) => a.status !== "Cancelado"),
      resumo,
      anterior,
      serie: serieMensal(atendimentos, lancamentos, 6),
      pendencias: calcularPendencias(base, pacientes),
      pacientes,
      tipos,
    };
  }, [data, tipo]);

  const { doDia, doDiaAtivos, resumo, anterior, pendencias, tipos } = painel;
  const nome = primeiroNome(user?.full_name);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-accent">
            {dataLonga(painel.hoje)}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
            {nome ? `Olá, ${nome}.` : "Olá."}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {doDiaAtivos.length} atendimento{doDiaAtivos.length === 1 ? "" : "s"} hoje ·{" "}
            {pendencias.notas.qtd} nota{pendencias.notas.qtd === 1 ? "" : "s"} a emitir
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to="/sincronizar">
              <RefreshCw className="mr-2 h-4 w-4" strokeWidth={1.7} />
              Sincronizar
            </Link>
          </Button>
          <Button onClick={() => setDialog({ open: true, atendimento: null })}>
            <CalendarPlus className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Novo atendimento
          </Button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PrecisaDeVoce pendencias={pendencias} loading={loading} faltas={resumo.faltas} />
        </div>
        <NotasResumo totais={data?.notasTotais} loading={loading} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-2.5">
        <p className="text-[11px] text-muted-foreground">
          Filtro aplicado aos indicadores, ao gráfico e à lista de hoje
        </p>
        <FiltroTipo tipos={tipos} value={tipo} onChange={setTipo} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Recebido no mês"
          value={brl(resumo.recebido)}
          hint={`${resumo.sessoes} consultas realizadas`}
          icon={Wallet}
          delta={variacao(resumo.recebido, anterior.recebido)}
        />
        <KpiCard
          label="A receber"
          value={brl(resumo.aReceber)}
          hint="consultas realizadas em aberto"
          icon={CircleDollarSign}
          tone="accent"
          delta={variacao(resumo.aReceber, anterior.aReceber)}
        />
        <KpiCard
          label="Despesas do mês"
          value={brl(resumo.despesas)}
          hint="lançamentos efetivados"
          icon={ReceiptText}
          delta={variacao(resumo.despesas, anterior.despesas)}
          deltaInvertido
        />
        <KpiCard
          label="Saldo do mês"
          value={brl(resumo.saldo)}
          hint={resumo.saldo >= 0 ? "caixa positivo" : "caixa negativo"}
          icon={TrendingUp}
          tone="dark"
          delta={variacao(resumo.saldo, anterior.saldo)}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-3xl border border-border/70 bg-card p-6 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg">Entradas e saídas</h2>
              <p className="text-xs text-muted-foreground">Últimos 6 meses</p>
            </div>
            <div className="flex gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <i className="h-2 w-2 rounded-full bg-primary" />
                Entradas
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2 w-2 rounded-full" style={{ background: "hsl(var(--chart-2))" }} />
                Saídas
              </span>
            </div>
          </div>
          <div className="mt-5">
            {loading ? (
              <Skeleton className="h-60 w-full rounded-2xl" />
            ) : (
              <RevenueChart data={painel.serie} />
            )}
          </div>
        </section>

        <GoogleAgendaCard
          eventos={eventosGoogle}
          carregando={googleCarregando}
          erro={googleErro}
        />
      </div>

      <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border/60 px-6 py-5">
          <div>
            <h2 className="font-display text-lg">Hoje</h2>
            <p className="text-xs text-muted-foreground">
              Toque no nome para editar ou registre no item
            </p>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/agenda">Ver agenda</Link>
          </Button>
        </div>
        {loading ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : doDia.length ? (
          <div>
            {doDia.map((atendimento) => (
              <AtendimentoItem
                key={atendimento.id}
                atendimento={atendimento}
                onChanged={reload}
                onEdit={(a) => setDialog({ open: true, atendimento: a })}
              />
            ))}
          </div>
        ) : (
          <div className="px-6 py-10 text-center">
            <p className="font-display text-lg">Nenhum atendimento hoje</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Aproveite para revisar pendências ou agendar a próxima consulta.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setDialog({ open: true, atendimento: null })}
            >
              <CalendarPlus className="mr-2 h-4 w-4" strokeWidth={1.7} />
              Agendar atendimento
            </Button>
          </div>
        )}
      </section>

      <AtendimentoDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        atendimento={dialog.atendimento}
        pacientes={painel.pacientes}
        onSaved={reload}
      />
    </div>
  );
}