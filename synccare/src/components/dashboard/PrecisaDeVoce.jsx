import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function PrecisaDeVoce({ pendencias, loading, faltas = 0 }) {
  const tiles = [
    {
      rotulo: "Pagamentos em aberto",
      detalhe: brl(pendencias.pagamentos.valor),
      qtd: pendencias.pagamentos.qtd,
    },
    {
      rotulo: "Notas a emitir",
      detalhe: brl(pendencias.notas.valor),
      qtd: pendencias.notas.qtd,
    },
    {
      rotulo: "Agendadas vencidas",
      detalhe: "confirmar se aconteceram",
      qtd: pendencias.vencidas.qtd,
    },
    {
      rotulo: "Sem retorno",
      detalhe: "30 dias ou mais sem consulta",
      qtd: pendencias.semRetorno.qtd,
    },
    {
      rotulo: "Sem cadastro",
      detalhe: "vincular ao paciente",
      qtd: pendencias.semCadastro.qtd,
    },
  ];

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
            Central de comando
          </p>
          <h2 className="mt-1 font-display text-xl">O que precisa de você</h2>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-[11px] text-muted-foreground">
            {pendencias.total} em aberto · {faltas} falta{faltas === 1 ? "" : "s"} no mês
          </p>
          <Link
            to="/pendencias"
            className="flex shrink-0 items-center gap-1 text-[11px] text-accent hover:underline"
          >
            Ver tudo <ArrowRight className="h-3 w-3" strokeWidth={2} />
          </Link>
        </div>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-[92px] w-full rounded-2xl" />
          ))
        ) : (
          tiles.map((tile) => (
            <Link
              key={tile.rotulo}
              to="/pendencias"
              className={cn(
                "rounded-2xl border px-4 py-3.5 transition-colors",
                tile.qtd
                  ? "border-accent/25 bg-accent/[0.06] hover:bg-accent/[0.1]"
                  : "border-border/60 bg-secondary/30 hover:bg-secondary/60"
              )}
            >
              <span className="block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {tile.rotulo}
              </span>
              <span
                className={cn(
                  "mt-2 block font-display text-2xl leading-none tabular-nums",
                  tile.qtd ? "text-foreground" : "text-muted-foreground/60"
                )}
              >
                {tile.qtd}
              </span>
              <span className="mt-1.5 block truncate text-[11px] text-muted-foreground">
                {tile.detalhe}
              </span>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}