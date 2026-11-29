import { base44 } from "@/api/base44Client";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { dataCurta } from "@/lib/format";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function LancamentoRow({ lancamento, onChanged }) {
  const entrada = lancamento.tipo === "Entrada";

  const remover = async () => {
    await base44.entities.Lancamento.delete(lancamento.id);
    toast.success("Lançamento removido.");
    onChanged?.();
  };

  return (
    <div className="group flex items-center gap-3 border-b border-border/60 px-4 py-3 last:border-0">
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-medium",
          entrada ? "bg-emerald-50 text-emerald-700" : "bg-accent/10 text-accent"
        )}
      >
        {entrada ? "+" : "−"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{lancamento.descricao}</p>
        <p className="text-[11px] text-muted-foreground">
          {lancamento.categoria || "Outros"} · {dataCurta(lancamento.data)}
        </p>
      </div>
      <span
        className={cn(
          "text-sm tabular-nums",
          entrada ? "text-emerald-700" : "text-foreground/80"
        )}
      >
        {entrada ? "+" : "−"} {brl(lancamento.valor)}
      </span>
      <button
        type="button"
        onClick={remover}
        className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground/50 opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
        aria-label="Remover lançamento"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}