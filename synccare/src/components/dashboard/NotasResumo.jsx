import { Link } from "@tanstack/react-router";
import { ArrowRight, ReceiptText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { brl } from "@/lib/format";

export default function NotasResumo({ totais, loading }) {
  const emitidas = totais?.emitidas || { qtd: 0, valor: 0 };
  const pendentes = totais?.pendentes || { qtd: 0, valor: 0 };

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base">Notas fiscais</h2>
          <p className="text-[11px] text-muted-foreground">Emitidas no site da Alume (PJ)</p>
        </div>
        <ReceiptText className="h-4 w-4 text-muted-foreground/60" strokeWidth={1.6} />
      </div>

      {loading ? (
        <Skeleton className="mt-4 h-16 w-full rounded-xl" />
      ) : (
        <>
          <p className="mt-4 font-display text-2xl leading-none tabular-nums">
            {brl(emitidas.valor)}
          </p>
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            {emitidas.qtd} nota{emitidas.qtd === 1 ? "" : "s"} emitida
            {emitidas.qtd === 1 ? "" : "s"}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
            <p className="text-[11px] text-muted-foreground">
              {pendentes.qtd
                ? `${pendentes.qtd} sem nota · ${brl(pendentes.valor)}`
                : "Nenhuma nota pendente"}
            </p>
            <Link
              to="/relatorios"
              className="flex items-center gap-1 text-[11px] text-accent hover:underline"
            >
              Relatório <ArrowRight className="h-3 w-3" strokeWidth={2} />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}