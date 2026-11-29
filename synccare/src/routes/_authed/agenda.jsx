import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import WeekGrid from "@/components/agenda/WeekGrid";
import AtendimentoDialog from "@/components/atendimentos/AtendimentoDialog";
import MonthSwitcher from "@/components/common/MonthSwitcher";
import PageHeader from "@/components/common/PageHeader";
import KpiCard from "@/components/dashboard/KpiCard";
import LancamentoDialog from "@/components/financeiro/LancamentoDialog";
import LancamentosCard from "@/components/financeiro/LancamentosCard";
import NotasCard from "@/components/notas/NotasCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useEventosGoogle from "@/hooks/useEventosGoogle";
import { classificarEventos } from "@/lib/agendaGoogle";
import { brl, dataCurta, hora } from "@/lib/format";
import { addDays, addMonths, resumoMes, startOfMonth, startOfWeek } from "@/lib/metrics";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/agenda")({
  component: AgendaFaturamento,
  head: () => ({ meta: [{ title: "Agenda & Faturamento · Dra. Jéssica" }] }),
});

function AgendaFaturamento() {
  const [mes, setMes] = useState(() => startOfMonth(new Date()));
  const [semana, setSemana] = useState(() => startOfWeek(new Date()));
  const [atendimentoDialog, setAtendimentoDialog] = useState({ open: false, atendimento: null, date: null });
  const [lancamentoOpen, setLancamentoOpen] = useState(false);

  const semanaInicio = semana.getTime();
  const mesInicio = mes.getTime();

  const { data, loading, reload } = useAsync(async () => {
    const semanaFim = addDays(new Date(semanaInicio), 7);
    const mesFim = addMonths(new Date(mesInicio), 1);

    const [semanaAt, mesAt, lancamentos, pacientes] = await Promise.all([
      base44.entities.Atendimento.filter(
        { data_hora: { $gte: new Date(semanaInicio).toISOString(), $lt: semanaFim.toISOString() } },
        { sort: "data_hora", limit: 200 }
      ),
      base44.entities.Atendimento.filter(
        { data_hora: { $gte: new Date(mesInicio).toISOString(), $lt: mesFim.toISOString() } },
        { sort: "data_hora", limit: 500 }
      ),
      base44.entities.Lancamento.filter(
        { data: { $gte: new Date(mesInicio).toISOString(), $lt: mesFim.toISOString() } },
        { sort: "-data", limit: 300 }
      ),
      base44.entities.Paciente.list({ sort: "nome", limit: 300 }),
    ]);

    return {
      semanaAt: asList(semanaAt),
      mesAt: asList(mesAt),
      lancamentos: asList(lancamentos),
      pacientes: asList(pacientes),
    };
  }, [semanaInicio, mesInicio]);

  const {
    eventos: eventosGoogle,
    erro: googleErro,
    carregando: googleCarregando,
  } = useEventosGoogle(new Date(semanaInicio), addDays(new Date(semanaInicio), 7));

  const semanaAt = data?.semanaAt || [];
  const mesAt = data?.mesAt || [];
  const lancamentos = data?.lancamentos || [];
  const pacientes = data?.pacientes || [];
  const resumo = resumoMes(mesAt, lancamentos);

  const eventosClassificados = classificarEventos(eventosGoogle, pacientes);
  const dias = Array.from({ length: 7 }, (_, i) => addDays(new Date(semanaInicio), i));
  const mudarSemana = (dias) => setSemana(addDays(new Date(semanaInicio), dias));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Agenda e caixa"
        title="Agenda & Faturamento"
        description="Seus atendimentos da semana e o que entrou e saiu no mês."
      >
        <MonthSwitcher date={mes} onChange={(d) => setMes(startOfMonth(d))} />
        <Button onClick={() => setAtendimentoDialog({ open: true, atendimento: null, date: null })}>
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.7} />
          Atendimento
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Recebido no mês" value={brl(resumo.recebido)} hint={`${resumo.sessoes} consultas realizadas`} />
        <KpiCard label="A receber" value={brl(resumo.aReceber)} hint="consultas em aberto" tone="accent" />
        <KpiCard label="Despesas" value={brl(resumo.despesas)} hint="lançamentos do mês" />
        <KpiCard label="Saldo" value={brl(resumo.saldo)} hint={resumo.saldo >= 0 ? "caixa positivo" : "caixa negativo"} tone="dark" />
      </div>

      <section className="rounded-3xl border border-border/70 bg-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg">Sua semana</h2>
            <p className="text-xs capitalize text-muted-foreground">
              {dataCurta(new Date(semanaInicio))} a {dataCurta(addDays(new Date(semanaInicio), 6))}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={() => mudarSemana(-7)} aria-label="Semana anterior">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" className="h-8" onClick={() => setSemana(startOfWeek(new Date()))}>
              Hoje
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={() => mudarSemana(7)} aria-label="Próxima semana">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-40 w-full rounded-2xl" />
        ) : (
          <WeekGrid
            dias={dias}
            atendimentos={semanaAt}
            eventosGoogle={eventosClassificados}
            onSelect={(atendimento) => setAtendimentoDialog({ open: true, atendimento, date: null })}
            onSelectGoogle={(evento) =>
              setAtendimentoDialog({
                open: true,
                atendimento: null,
                date: new Date(evento.inicio),
                prefill: {
                  hora: hora(evento.inicio),
                  paciente_nome: evento.pacienteNome || evento.titulo,
                  duracao_min: evento.duracaoMin || 50,
                  observacoes: evento.descricao || "",
                  google_event_id: evento.id,
                },
              })
            }
            onAdd={(date) => setAtendimentoDialog({ open: true, atendimento: null, date })}
          />
        )}

        {googleErro ? (
          <p className="mt-3 text-[11px] text-muted-foreground">
            Google Agenda indisponível agora — os atendimentos abaixo continuam normais.
          </p>
        ) : !googleCarregando && eventosGoogle.length ? (
          <p className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
            <i className="h-2 w-2 rounded-full border border-dashed border-primary/60" />
            Borda tracejada: evento da Google Agenda. Clique para registrar como atendimento.
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <LancamentosCard
          lancamentos={lancamentos}
          onAdd={() => setLancamentoOpen(true)}
          onChanged={reload}
        />
        <NotasCard atendimentos={mesAt} onChanged={reload} />
      </div>

      <AtendimentoDialog
        open={atendimentoDialog.open}
        onOpenChange={(open) => setAtendimentoDialog((prev) => ({ ...prev, open }))}
        atendimento={atendimentoDialog.atendimento}
        defaultDate={atendimentoDialog.date}
        prefill={atendimentoDialog.prefill}
        pacientes={pacientes}
        onSaved={reload}
      />
      <LancamentoDialog open={lancamentoOpen} onOpenChange={setLancamentoOpen} onSaved={reload} />
    </div>
  );
}