import { cn } from "@/lib/utils";

const OPCOES = [
  { valor: null, label: "Tudo" },
  { valor: "Entrada", label: "Entradas" },
  { valor: "Saída", label: "Saídas" },
];

export default function FiltroTipoFin({ valor, onChange }) {
  return (
    <div className="flex rounded-full border border-border/80 bg-card p-1">
      {OPCOES.map((o) => (
        <button
          key={o.label}
          type="button"
          onClick={() => onChange(o.valor)}
          className={cn(
            "rounded-full px-3 py-1 text-xs transition-colors",
            valor === o.valor ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}