import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function PendenciaSecao({ titulo, descricao, qtd = 0, valor, children }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-6 py-4">
        <div>
          <h2 className="font-display text-lg">{titulo}</h2>
          {descricao ? <p className="text-xs text-muted-foreground">{descricao}</p> : null}
        </div>
        <div className="flex items-center gap-3">
          {valor ? <span className="text-sm tabular-nums text-muted-foreground">{brl(valor)}</span> : null}
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums",
              qtd ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"
            )}
          >
            {qtd}
          </span>
        </div>
      </div>
      {children}
    </section>
  );
}