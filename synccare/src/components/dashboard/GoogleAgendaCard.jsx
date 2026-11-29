import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { dataCurta, hora } from "@/lib/format";

export default function GoogleAgendaCard({ eventos = [], carregando, erro }) {
  const proximos = eventos.slice(0, 5);

  return (
    <section className="flex flex-col rounded-3xl border border-border/70 bg-card p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-secondary">
          <CalendarDays className="h-5 w-5 text-primary" strokeWidth={1.6} />
        </span>
        <div>
          <h2 className="font-display text-lg">Google Agenda</h2>
          <p className="text-xs text-muted-foreground">
            Seus próximos eventos, atualizados sozinhos.
          </p>
        </div>
      </div>

      <div className="mt-5 flex-1 space-y-2">
        {carregando ? (
          <>
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </>
        ) : erro ? (
          <p className="rounded-2xl bg-secondary/60 px-4 py-3 text-[11px] text-muted-foreground">
            Não consegui ler a Google Agenda agora. Os atendimentos do painel continuam normais.
          </p>
        ) : proximos.length ? (
          proximos.map((evento) => (
            <div
              key={evento.id}
              className="rounded-2xl border border-dashed border-primary/20 bg-primary/[0.03] px-4 py-2.5"
            >
              <p className="font-mono text-[10px] uppercase text-muted-foreground">
                {dataCurta(evento.inicio)} · {hora(evento.inicio)}
              </p>
              <p className="truncate text-sm">{evento.titulo}</p>
            </div>
          ))
        ) : (
          <p className="rounded-2xl bg-secondary/60 px-4 py-3 text-[11px] text-muted-foreground">
            Nada agendado nos próximos dias.
          </p>
        )}
      </div>

      <Link
        to="/agenda"
        className="mt-4 flex items-center justify-between rounded-2xl bg-secondary/70 px-4 py-3 transition-colors hover:bg-secondary"
      >
        <span className="text-sm">Ver na agenda da semana</span>
        <ArrowRight className="h-4 w-4 text-muted-foreground" strokeWidth={1.7} />
      </Link>
    </section>
  );
}