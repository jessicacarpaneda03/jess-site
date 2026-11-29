import { Skeleton } from "@/components/ui/skeleton";
import { brl } from "@/lib/format";

export default function ResumoNotasGeral({ totais, loading, legenda = "histórico completo" }) {
  const emitidas = totais?.emitidas || { qtd: 0, valor: 0 };
  const pendentes = totais?.pendentes || { qtd: 0, valor: 0 };

  return (
    <section className="grid gap-4 rounded-3xl border border-border/70 bg-card p-5 sm:grid-cols-2">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Todas as notas emitidas
        </p>
        {loading ? (
          <Skeleton className="mt-2 h-7 w-32 rounded-lg" />
        ) : (
          <p className="mt-2 font-display text-2xl leading-none tabular-nums">
            {brl(emitidas.valor)}
          </p>
        )}
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          {emitidas.qtd} nota{emitidas.qtd === 1 ? "" : "s"} emitida
          {emitidas.qtd === 1 ? "" : "s"} · {legenda}
        </p>
      </div>

      <div className="sm:border-l sm:border-border/60 sm:pl-5">
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Consultas ainda sem nota
        </p>
        {loading ? (
          <Skeleton className="mt-2 h-7 w-20 rounded-lg" />
        ) : (
          <p className="mt-2 font-display text-2xl leading-none tabular-nums">{pendentes.qtd}</p>
        )}
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          {brl(pendentes.valor)} em consultas realizadas
        </p>
      </div>
    </section>
  );
}