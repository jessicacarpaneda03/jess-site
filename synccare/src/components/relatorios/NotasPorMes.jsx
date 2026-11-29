import { Skeleton } from "@/components/ui/skeleton";
import { brl } from "@/lib/format";

export default function NotasPorMes({ serie, loading }) {
  const maior = Math.max(...serie.map((item) => item.valor), 1);
  const total = serie.reduce((soma, item) => soma + item.valor, 0);

  return (
    <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-6 py-4">
        <div>
          <h2 className="font-display text-lg">Notas emitidas mês a mês</h2>
          <p className="text-xs text-muted-foreground">Valor e quantidade de notas por mês</p>
        </div>
        <span className="rounded-full bg-primary/[0.08] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-primary">
          {brl(total)}
        </span>
      </div>

      {loading ? (
        <div className="space-y-2 p-4">
          <Skeleton className="h-8 w-full rounded-lg" />
          <Skeleton className="h-8 w-full rounded-lg" />
          <Skeleton className="h-8 w-full rounded-lg" />
        </div>
      ) : serie.length ? (
        serie.map((item) => (
          <div
            key={item.chave}
            className="flex items-center gap-3 border-b border-border/60 px-6 py-2.5 last:border-0"
          >
            <span className="w-16 shrink-0 text-[11px] uppercase tracking-wide text-muted-foreground">
              {item.label}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary/70"
                style={{ width: `${Math.max(4, (item.valor / maior) * 100)}%` }}
              />
            </div>
            <span className="w-14 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">
              {item.qtd} NF
            </span>
            <span className="w-24 shrink-0 text-right text-sm tabular-nums">{brl(item.valor)}</span>
          </div>
        ))
      ) : (
        <p className="px-6 py-8 text-sm text-muted-foreground">
          Nenhuma nota emitida no período selecionado.
        </p>
      )}
    </section>
  );
}