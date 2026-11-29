import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarRange, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import EventoAgendaItem from "@/components/agendas/EventoAgendaItem";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useEventosGoogle from "@/hooks/useEventosGoogle";
import { classificarEventos } from "@/lib/agendaGoogle";
import { dataCurta, hora } from "@/lib/format";
import { importarAtendimentos } from "@/lib/importar";
import { addDays, addMonths, dayKey, startOfMonth, startOfWeek } from "@/lib/metrics";
import { asList, useAsync } from "@/lib/queries";
import { cn } from "@/lib/utils";

const JANELAS = [
  { id: "hoje", label: "Hoje" },
  { id: "semana", label: "Esta semana" },
  { id: "mes", label: "Este mês" },
];

function calcularJanela(id) {
  const hoje = new Date();
  if (id === "hoje") {
    const inicio = new Date(hoje);
    inicio.setHours(0, 0, 0, 0);
    return [inicio, addDays(inicio, 1)];
  }
  if (id === "mes") {
    const inicio = startOfMonth(hoje);
    return [inicio, addMonths(inicio, 1)];
  }
  const inicio = startOfWeek(hoje);
  return [inicio, addDays(inicio, 7)];
}

const paraAtendimento = (evento) => ({
  paciente_nome: evento.pacienteNome || evento.titulo,
  data_hora: evento.inicio,
  duracao_min: evento.duracaoMin,
  observacoes: evento.descricao,
  google_event_id: evento.id,
});

export const Route = createFileRoute("/_authed/agendas")({
  component: PainelAgendas,
  head: () => ({ meta: [{ title: "Painel de Agendas · Dra. Jéssica" }] }),
});

function PainelAgendas() {
  const [janela, setJanela] = useState("semana");
  const [criando, setCriando] = useState(null);
  const [sincronizando, setSincronizando] = useState(false);

  const [inicio, fim] = useMemo(() => calcularJanela(janela), [janela]);
  const inicioMs = inicio.getTime();
  const fimMs = fim.getTime();

  const { eventos, carregando, erro, recarregar } = useEventosGoogle(inicio, fim);

  const { data, reload } = useAsync(
    () =>
      Promise.all([
        base44.entities.Atendimento.filter(
          { data_hora: { $gte: new Date(inicioMs).toISOString(), $lt: new Date(fimMs).toISOString() } },
          { limit: 500 }
        ),
        base44.entities.Paciente.list({ sort: "nome", limit: 300 }),
      ]),
    [inicioMs, fimMs]
  );

  useEffect(() => {
    const timer = setInterval(() => recarregar(), 60000);
    return () => clearInterval(timer);
  }, [recarregar]);

  const atendimentos = asList(data?.[0]);
  const pacientes = asList(data?.[1]);

  const idsRegistrados = new Set(atendimentos.map((a) => a.google_event_id).filter(Boolean));
  const horariosRegistrados = new Set(
    atendimentos.map((a) => `${dayKey(a.data_hora)}|${hora(a.data_hora)}`)
  );

  const classificados = classificarEventos(eventos, pacientes).map((evento) => ({
    ...evento,
    importado:
      idsRegistrados.has(evento.id) ||
      horariosRegistrados.has(`${dayKey(evento.inicio)}|${hora(evento.inicio)}`),
  }));

  const porDia = useMemo(() => {
    const mapa = new Map();
    classificados.forEach((evento) => {
      const chave = dayKey(evento.inicio);
      if (!mapa.has(chave)) mapa.set(chave, []);
      mapa.get(chave).push(evento);
    });
    return [...mapa.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [eventos, pacientes, atendimentos]);

  const pendentes = classificados.filter((evento) => !evento.importado);
  const provaveis = pendentes.filter((evento) => evento.provavel);

  const criar = async (evento) => {
    setCriando(evento.id);
    try {
      await importarAtendimentos([paraAtendimento(evento)], pacientes, "Google Agenda");
      toast.success("Atendimento criado a partir da agenda.");
      reload();
    } catch (falha) {
      toast.error("Não foi possível criar o atendimento.");
    } finally {
      setCriando(null);
    }
  };

  const sincronizar = async () => {
    if (!provaveis.length) {
      toast.info("Nenhum evento novo para sincronizar.");
      return;
    }
    setSincronizando(true);
    try {
      const total = await importarAtendimentos(provaveis.map(paraAtendimento), pacientes, "Google Agenda");
      toast.success(`${total} atendimento(s) criado(s) a partir da agenda.`);
      reload();
    } catch (falha) {
      toast.error("Não foi possível sincronizar agora.");
    } finally {
      setSincronizando(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Google Agenda"
        title="Painel de Agendas"
        description="Todos os seus eventos em um só lugar, atualizados automaticamente. Os que parecem consulta já entram na agenda como atendimento."
      >
        <Button variant="outline" onClick={recarregar} disabled={carregando}>
          {carregando ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" strokeWidth={1.7} />
          )}
          Atualizar
        </Button>
        <Button onClick={sincronizar} disabled={sincronizando || !provaveis.length}>
          <Sparkles className="mr-2 h-4 w-4" strokeWidth={1.8} />
          {sincronizando ? "Sincronizando…" : `Sincronizar ${provaveis.length}`}
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-1.5">
        {JANELAS.map((opcao) => (
          <button
            key={opcao.id}
            type="button"
            onClick={() => setJanela(opcao.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs transition-colors",
              janela === opcao.id
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border/80 text-muted-foreground hover:text-foreground"
            )}
          >
            {opcao.label}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-muted-foreground">
          {pendentes.length} evento(s) ainda sem atendimento
        </span>
      </div>

      {erro ? (
        <p className="rounded-2xl bg-destructive/5 px-4 py-3 text-xs text-destructive">
          Não consegui ler sua Google Agenda agora. Confirme se a conexão está autorizada e tente
          novamente.
        </p>
      ) : null}

      {carregando && !classificados.length ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      ) : porDia.length ? (
        <div className="space-y-5">
          {porDia.map(([dia, lista]) => (
            <section key={dia} className="rounded-3xl border border-border/70 bg-card p-4">
              <div className="mb-2 flex items-center gap-2">
                <CalendarRange className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
                <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {dataCurta(new Date(`${dia}T12:00:00`))}
                </h2>
                <span className="text-[11px] text-muted-foreground">· {lista.length} evento(s)</span>
              </div>
              <ul className="space-y-1.5">
                {lista.map((evento) => (
                  <EventoAgendaItem
                    key={evento.id}
                    evento={evento}
                    criando={criando}
                    onCriar={criar}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-border/80 bg-card px-5 py-8 text-center text-sm text-muted-foreground">
          Nenhum evento com horário neste período.
        </p>
      )}
    </div>
  );
}