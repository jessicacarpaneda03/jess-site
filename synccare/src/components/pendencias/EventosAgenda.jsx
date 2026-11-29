import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import useEventosGoogle from "@/hooks/useEventosGoogle";
import { classificarEventos } from "@/lib/agendaGoogle";
import { dataCurta, hora } from "@/lib/format";
import { addDays, dayKey } from "@/lib/metrics";

export default function EventosAgenda({ atendimentos = [], pacientes = [] }) {
  const janela = useMemo(
    () => ({ inicio: new Date(Date.now() - 7 * 86400000), fim: addDays(new Date(), 7) }),
    []
  );

  const { eventos, carregando, erro } = useEventosGoogle(janela.inicio, janela.fim);

  const registrados = new Set(
    atendimentos.flatMap((a) => [
      a.google_event_id || "",
      `${dayKey(a.data_hora)}|${hora(a.data_hora)}`,
    ])
  );

  const pendentes = classificarEventos(eventos, pacientes).filter(
    (evento) =>
      evento.provavel &&
      !evento.pacienteNome &&
      !registrados.has(evento.id) &&
      !registrados.has(`${dayKey(evento.inicio)}|${hora(evento.inicio)}`)
  );

  if (erro) return null;

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarCheck className="h-4 w-4 text-accent" strokeWidth={1.8} />
          <h2 className="font-display text-base">Google Agenda</h2>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {carregando ? "lendo a agenda…" : `${pendentes.length} evento(s) para conferir`}
        </span>
      </div>

      <p className="mt-1 text-xs text-muted-foreground">
        Eventos que parecem consulta e ainda não são atendimentos. Os eventos de pacientes já
        cadastrados entram automaticamente.
      </p>

      {carregando ? (
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Lendo seus eventos…
        </p>
      ) : pendentes.length ? (
        <>
          <ul className="mt-4 space-y-1.5">
            {pendentes.slice(0, 3).map((evento) => (
              <li
                key={evento.id}
                className="flex items-center gap-3 rounded-xl bg-secondary/40 px-3 py-2"
              >
                <span className="w-16 shrink-0 text-[11px] text-muted-foreground">
                  {dataCurta(evento.inicio)} · {hora(evento.inicio)}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">{evento.titulo}</span>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link to="/agendas">Revisar no Painel de Agendas</Link>
          </Button>
        </>
      ) : (
        <p className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
          Tudo em sincronia: nenhum evento de consulta ficou sem atendimento.
        </p>
      )}
    </section>
  );
}