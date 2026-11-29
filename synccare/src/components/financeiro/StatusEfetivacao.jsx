import { CheckCircle2, Clock } from "lucide-react";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

const ICONES = { Efetivado: CheckCircle2, Pendente: Clock };

export default function StatusEfetivacao({ status, selecionado, onSelect }) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Status de efetivação</p>
      <div className="mt-4 grid gap-3">
        {status.map((s) => {
          const Icone = ICONES[s.nome];
          const ativo = selecionado === s.nome;
          return (
            <button
              key={s.nome}
              type="button"
              onClick={() => onSelect(ativo ? null : s.nome)}
              className={cn(
                "rounded-2xl border p-4 text-left transition-colors",
                ativo ? "border-accent bg-accent/[0.08]" : "border-border/70 hover:bg-secondary/60"
              )}
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                <Icone className="h-4 w-4 opacity-60" strokeWidth={1.7} />
                {s.nome}
              </div>
              <div className="mt-2 flex justify-between text-xs">
                <span className="text-muted-foreground">Entradas</span>
                <span className="tabular-nums">{brl(s.entradas)}</span>
              </div>
              <div className="mt-1 flex justify-between text-xs">
                <span className="text-muted-foreground">Saídas</span>
                <span className="tabular-nums">{brl(s.saidas)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}