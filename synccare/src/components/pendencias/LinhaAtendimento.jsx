import { brl, dataCurta, hora } from "@/lib/format";

export default function LinhaAtendimento({ atendimento, children }) {
  const h = hora(atendimento.data_hora);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border/60 px-6 py-3 last:border-0">
      <span className="w-24 shrink-0 text-[11px] text-muted-foreground">
        {dataCurta(atendimento.data_hora)}
        {h === "00:00" ? "" : ` · ${h}`}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm">{atendimento.paciente_nome}</span>
      {atendimento.regime ? (
        <span className="rounded-full border border-border/80 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
          {atendimento.regime}
        </span>
      ) : null}
      <span className="text-sm tabular-nums text-foreground/80">{brl(atendimento.valor)}</span>
      <div className="flex items-center gap-1.5">{children}</div>
    </div>
  );
}