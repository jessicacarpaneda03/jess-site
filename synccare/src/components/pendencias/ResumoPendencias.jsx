import { Skeleton } from "@/components/ui/skeleton";
import { brl } from "@/lib/format";

export default function ResumoPendencias({ pendencias, loading }) {
  const itens = [
    { rotulo: "Em aberto a receber", valor: brl(pendencias.pagamentos.valor), nota: `${pendencias.pagamentos.qtd} consultas` },
    { rotulo: "Notas a emitir", valor: brl(pendencias.notas.valor), nota: `${pendencias.notas.qtd} consultas` },
    { rotulo: "Agendadas vencidas", valor: brl(pendencias.vencidas.valor), nota: `${pendencias.vencidas.qtd} consultas` },
    { rotulo: "Sem retorno", valor: `${pendencias.semRetorno.qtd}`, nota: "pacientes" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {itens.map((item) => (
        <div key={item.rotulo} className="rounded-2xl border border-border/70 bg-card px-5 py-4">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {item.rotulo}
          </p>
          {loading ? (
            <Skeleton className="mt-3 h-7 w-24 rounded-lg" />
          ) : (
            <p className="mt-2 font-display text-xl leading-none tabular-nums">{item.valor}</p>
          )}
          <p className="mt-1.5 text-[11px] text-muted-foreground">{item.nota}</p>
        </div>
      ))}
    </div>
  );
}