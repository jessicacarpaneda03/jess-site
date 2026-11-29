import { brl, dataBR } from "@/lib/format";

export default function NotaEmitidaRow({ atendimento }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border/60 px-6 py-3 last:border-0">
      <span className="w-20 shrink-0 text-[11px] text-muted-foreground">
        {dataBR(atendimento.data_nota || atendimento.data_hora)}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm">{atendimento.paciente_nome}</span>
      {atendimento.regime ? (
        <span className="rounded-full border border-border/80 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
          {atendimento.regime}
        </span>
      ) : null}
      <span className="w-24 shrink-0 truncate text-[11px] text-muted-foreground">
        {atendimento.nota_numero ? `NF ${atendimento.nota_numero}` : "NF —"}
      </span>
      <span className="text-sm tabular-nums text-foreground/80">{brl(atendimento.valor)}</span>
    </div>
  );
}