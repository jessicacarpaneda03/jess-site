import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import KpiCard from "@/components/dashboard/KpiCard";
import NotaEmitidaRow from "@/components/notas/NotaEmitidaRow";
import NotaFiscalDialog from "@/components/notas/NotaFiscalDialog";
import ResumoNotasGeral from "@/components/notas/ResumoNotasGeral";
import BotaoAcao from "@/components/pendencias/BotaoAcao";
import LinhaAtendimento from "@/components/pendencias/LinhaAtendimento";
import ExportarConsultas from "@/components/relatorios/ExportarConsultas";
import FiltrosNotas, { FILTROS_INICIAIS, MESES } from "@/components/relatorios/FiltrosNotas";
import NotasPorMes from "@/components/relatorios/NotasPorMes";
import { Skeleton } from "@/components/ui/skeleton";
import { brl, dataBR, mesCurto } from "@/lib/format";
import { dayKey, resumoMes } from "@/lib/metrics";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/relatorios")({
  component: Relatorios,
  head: () => ({ meta: [{ title: "Relatórios · Dra. Jéssica" }] }),
});

const soma = (lista) => lista.reduce((total, item) => total + (Number(item.valor) || 0), 0);
const porData = (a, b) => new Date(a.data_hora) - new Date(b.data_hora);
const rotuloMes = (chave) => `${mesCurto(`${chave}-15T12:00:00`).replace(".", "")}/${chave.slice(0, 4)}`;

function Relatorios() {
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS);
  const [nota, setNota] = useState(null);

  const { data, loading, reload } = useAsync(async () => {
    const [atendimentos, lancamentos, pacientes, planos] = await Promise.all([
      base44.entities.Atendimento.filter({ status: "Realizado" }, { sort: "-data_hora", limit: 1000 }),
      base44.entities.Lancamento.list("-data", 500),
      base44.entities.Paciente.list("nome", 500),
      base44.entities.Plano.list("nome", 100),
    ]);

    return {
      atendimentos: asList(atendimentos),
      lancamentos: asList(lancamentos),
      pacientes: asList(pacientes),
      planos: asList(planos),
    };
  }, []);

  const anos = useMemo(() => {
    const encontrados = new Set(
      (data?.atendimentos || []).map((a) => dayKey(a.data_hora).slice(0, 4))
    );
    encontrados.add(String(new Date().getFullYear()));
    return [...encontrados].sort().reverse();
  }, [data]);

  const pacientesPorPlano = useMemo(() => {
    const mapa = new Map();
    (data?.pacientes || []).forEach((paciente) => {
      if (!paciente.plano_id) return;
      const doPlano = mapa.get(paciente.plano_id) || new Set();
      doPlano.add(paciente.id);
      doPlano.add(paciente.nome);
      mapa.set(paciente.plano_id, doPlano);
    });
    return mapa;
  }, [data]);

  const filtroAtivo = Object.keys(FILTROS_INICIAIS).some(
    (campo) => filtros[campo] !== FILTROS_INICIAIS[campo]
  );

  const relatorio = useMemo(() => {
    const termo = filtros.paciente.trim().toLowerCase();
    const minimo = filtros.valorMin === "" ? null : Number(filtros.valorMin);
    const maximo = filtros.valorMax === "" ? null : Number(filtros.valorMax);
    const doPlano =
      filtros.plano === "todos" ? null : pacientesPorPlano.get(filtros.plano) || new Set();

    const combinaBase = (atendimento) => {
      if (termo && !(atendimento.paciente_nome || "").toLowerCase().includes(termo)) return false;
      if (doPlano && !doPlano.has(atendimento.paciente_id) && !doPlano.has(atendimento.paciente_nome))
        return false;
      const valor = Number(atendimento.valor) || 0;
      if (minimo !== null && valor < minimo) return false;
      if (maximo !== null && valor > maximo) return false;
      return true;
    };

    const atendimentos = (data?.atendimentos || []).filter((atendimento) => {
      const dia = dayKey(atendimento.data_hora);
      if (filtros.ano !== "todos" && dia.slice(0, 4) !== filtros.ano) return false;
      if (filtros.mes !== "todos" && String(Number(dia.slice(5, 7)) - 1) !== filtros.mes) return false;
      if (filtros.dia && dia !== filtros.dia) return false;
      return combinaBase(atendimento);
    });

    const emitidas = atendimentos.filter((a) => a.nota_emitida).sort((a, b) => porData(b, a));
    const semNota = atendimentos.filter((a) => !a.nota_emitida).sort(porData);

    const meses = new Map();
    (data?.atendimentos || [])
      .filter((atendimento) => {
        if (!atendimento.nota_emitida) return false;
        if (filtros.ano !== "todos" && dayKey(atendimento.data_hora).slice(0, 4) !== filtros.ano)
          return false;
        return combinaBase(atendimento);
      })
      .forEach((atendimento) => {
        const chave = dayKey(atendimento.data_hora).slice(0, 7);
        const atual = meses.get(chave) || { chave, qtd: 0, valor: 0 };
        atual.qtd += 1;
        atual.valor += Number(atendimento.valor) || 0;
        meses.set(chave, atual);
      });

    const serie = [...meses.values()]
      .sort((a, b) => (a.chave < b.chave ? 1 : -1))
      .map((item) => ({ ...item, label: rotuloMes(item.chave) }));

    return {
      emitidas,
      semNota,
      consultas: [...emitidas, ...semNota].sort(porData),
      serie,
      totais: {
        emitidas: { qtd: emitidas.length, valor: soma(emitidas) },
        pendentes: { qtd: semNota.length, valor: soma(semNota) },
      },
    };
  }, [data, filtros, pacientesPorPlano]);

  const partesPeriodo = [];
  if (filtros.ano !== "todos") partesPeriodo.push(filtros.ano);
  if (filtros.mes !== "todos") partesPeriodo.push(MESES[Number(filtros.mes)]);
  if (filtros.dia) partesPeriodo.push(dataBR(filtros.dia));
  const periodoLabel = partesPeriodo.length ? partesPeriodo.join(" · ") : "todas as consultas";

  const financeiro = useMemo(() => {
    const agora = new Date();
    const ano = filtros.ano === "todos" ? String(agora.getFullYear()) : filtros.ano;
    const mes =
      filtros.mes === "todos" ? String(agora.getMonth() + 1).padStart(2, "0") : String(Number(filtros.mes) + 1).padStart(2, "0");
    const prefixo = `${ano}-${mes}`;
    const atendimentos = (data?.atendimentos || []).filter((a) =>
      dayKey(a.data_hora).startsWith(prefixo)
    );
    const lancamentos = (data?.lancamentos || []).filter(
      (l) => String(l.data).slice(0, 7) === prefixo
    );

    return {
      resumo: resumoMes(atendimentos, lancamentos),
      periodo: rotuloMes(prefixo),
    };
  }, [data, filtros.ano, filtros.mes]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Financeiro e documentos"
        title="Relatórios"
        description="Notas emitidas mês a mês, com filtros por período, paciente, plano e valor."
      />

      <FiltrosNotas
        filtros={filtros}
        setFiltros={setFiltros}
        anos={anos}
        planos={data?.planos || []}
        onLimpar={() => setFiltros(FILTROS_INICIAIS)}
      />

      <ResumoNotasGeral
        totais={relatorio.totais}
        loading={loading}
        legenda={filtroAtivo ? "no período filtrado" : "histórico completo"}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard
          label="Recebido no período"
          value={brl(financeiro.resumo.recebido)}
          hint={`${financeiro.periodo} · ${financeiro.resumo.sessoes} consultas realizadas`}
        />
        <KpiCard
          label="Saldo no período"
          value={brl(financeiro.resumo.saldo)}
          hint={financeiro.resumo.saldo >= 0 ? "caixa positivo" : "caixa negativo"}
          tone="dark"
        />
      </div>

      <ExportarConsultas consultas={relatorio.consultas} periodo={periodoLabel} />

      <NotasPorMes serie={relatorio.serie} loading={loading} />

      <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-6 py-4">
          <div>
            <h2 className="font-display text-lg">Notas emitidas</h2>
            <p className="text-xs text-muted-foreground">
              Emitidas no site da Alume · valor total {brl(relatorio.totais.emitidas.valor)}
            </p>
          </div>
          <span className="rounded-full bg-primary/[0.08] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-primary">
            {relatorio.emitidas.length}
          </span>
        </div>
        {loading ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ) : relatorio.emitidas.length ? (
          relatorio.emitidas.map((atendimento) => (
            <NotaEmitidaRow key={atendimento.id} atendimento={atendimento} />
          ))
        ) : (
          <p className="px-6 py-8 text-sm text-muted-foreground">
            Nenhuma nota emitida no período selecionado.
          </p>
        )}
      </section>

      <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-6 py-4">
          <div>
            <h2 className="font-display text-lg">Consultas sem nota</h2>
            <p className="text-xs text-muted-foreground">
              Consultas realizadas que ainda pendem o documento
            </p>
          </div>
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-accent">
            {relatorio.semNota.length}
          </span>
        </div>
        {loading ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ) : relatorio.semNota.length ? (
          relatorio.semNota.map((atendimento) => (
            <LinhaAtendimento key={atendimento.id} atendimento={atendimento}>
              <BotaoAcao onClick={() => setNota(atendimento)}>Registrar emissão</BotaoAcao>
            </LinhaAtendimento>
          ))
        ) : (
          <p className="px-6 py-8 text-sm text-muted-foreground">
            Todas as consultas do período têm nota registrada.
          </p>
        )}
      </section>

      <NotaFiscalDialog
        open={!!nota}
        onOpenChange={(aberta) => !aberta && setNota(null)}
        atendimento={nota}
        onSaved={reload}
      />
    </div>
  );
}