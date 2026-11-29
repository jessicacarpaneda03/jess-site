import { ChevronLeft, ChevronRight } from "lucide-react";

const LABEL = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

export default function MonthSwitcher({ date, onChange }) {
  const shift = (amount) => {
    const next = new Date(date);
    next.setMonth(next.getMonth() + amount);
    onChange(next);
  };

  const label = LABEL.format(new Date(date));

  return (
    <div className="flex items-center gap-1 rounded-full border border-border/80 bg-card px-1.5 py-1">
      <button
        type="button"
        onClick={() => shift(-1)}
        className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        aria-label="Mês anterior"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="min-w-[9.5rem] text-center text-xs capitalize text-foreground">{label}</span>
      <button
        type="button"
        onClick={() => shift(1)}
        className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        aria-label="Próximo mês"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}