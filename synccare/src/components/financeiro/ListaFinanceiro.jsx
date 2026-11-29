import { brl, dataBR } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ListaFinanceiro({ lancamentos }) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        Lançamentos ({lancamentos.length})
      </p>
      {lancamentos.length ? (
        <ul className="mt-3 divide-y divide-border/60">
          {lancamentos.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-3 text-sm">
              <span className="w-16 shrink-0 text-xs tabular-nums text-muted-foreground">{dataBR(l.data)}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate">{l.descricao}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {[l.categoria, l.projeto_nome, l.efetivado === false ? "Pendente" : "Efetivado"].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span className={cn("shrink-0 tabular-nums font-medium", l.tipo === "Entrada" ? "text-primary" : "text-accent")}>
                {l.tipo === "Entrada" ? "+" : "−"} {brl(l.valor)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-center text-xs text-muted-foreground">Nenhum lançamento com esses filtros.</p>
      )}
    </div>
  );
}