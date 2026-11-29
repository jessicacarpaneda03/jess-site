import { Plus } from "lucide-react";
import { diaSemana, hora } from "@/lib/format";
import { dayKey } from "@/lib/metrics";
import { cn } from "@/lib/utils";

export default function WeekGrid({
  dias,
  atendimentos,
  eventosGoogle = [],
  onSelect,
  onSelectGoogle,
  onAdd,
}) {
  const hoje = dayKey(new Date());

  return (
    <div className="grid gap-2 md:grid-cols-7">
      {dias.map((dia) => {
        const chave = dayKey(dia);
        const itens = atendimentos
          .filter((a) => dayKey(a.data_hora) === chave && a.status !== "Cancelado")
          .sort((a, b) => new Date(a.data_hora) - new Date(b.data_hora));
        const doCalendario = eventosGoogle
          .filter((evento) => dayKey(evento.inicio) === chave)
          .filter((evento) => !itens.some((a) => hora(a.data_hora) === hora(evento.inicio)))
          .sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
        const isHoje = chave === hoje;

        return (
          <div
            key={chave}
            className={cn(
              "rounded-2xl border border-border/70 bg-background/40 p-2.5",
              isHoje && "border-primary/30 bg-primary/[0.04]"
            )}
          >
            <div className="flex items-center justify-between px-0.5 pb-2">
              <div>
                <p className="text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  {diaSemana(dia)}
                </p>
                <p className="font-display text-lg leading-none">{new Date(dia).getDate()}</p>
              </div>
              <button
                type="button"
                onClick={() => onAdd(dia)}
                className="grid h-6 w-6 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                aria-label="Novo atendimento"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-1">
              {itens.map((atendimento) => (
                <button
                  key={atendimento.id}
                  type="button"
                  onClick={() => onSelect(atendimento)}
                  className="w-full rounded-xl bg-card px-2 py-1.5 text-left shadow-[0_1px_0_rgba(0,0,0,0.02)] transition-colors hover:bg-secondary"
                >
                  <span className="block font-mono text-[9px] text-muted-foreground">
                    {hora(atendimento.data_hora) === "00:00" ? "—" : hora(atendimento.data_hora)}
                  </span>
                  <span className="block truncate text-[11px] font-medium">
                    {atendimento.paciente_nome}
                  </span>
                </button>
              ))}

              {doCalendario.map((evento) => (
                <button
                  key={evento.id}
                  type="button"
                  onClick={() => onSelectGoogle?.(evento)}
                  title="Evento da Google Agenda — clique para registrar como atendimento"
                  className="w-full rounded-xl border border-dashed border-primary/30 bg-primary/[0.04] px-2 py-1.5 text-left transition-colors hover:bg-primary/10"
                >
                  <span className="block font-mono text-[9px] text-muted-foreground">
                    {hora(evento.inicio)}
                  </span>
                  <span className="block truncate text-[11px] text-primary/90">{evento.titulo}</span>
                </button>
              ))}

              {!itens.length && !doCalendario.length ? (
                <p className="py-3 text-center text-[10px] text-muted-foreground">livre</p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}