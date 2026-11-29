import { cn } from "@/lib/utils";
import { STATUS } from "@/lib/marketing";

export const FILTROS = ["Todos", "Pendentes", ...STATUS];

export const consultaFiltro = (filtro) => {
  if (filtro === "Pendentes") return { status: { $ne: "Publicado" } };
  if (STATUS.includes(filtro)) return { status: filtro };
  return {};
};

export default function FiltroStatus({ valor, onChange, contagem = {} }) {
  return (
    <div className="flex flex-wrap gap-2">
      {FILTROS.map((filtro) => (
        <button
          key={filtro}
          type="button"
          onClick={() => onChange(filtro)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs transition-colors",
            valor === filtro
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          {filtro}
          {contagem[filtro] !== undefined ? <span className="ml-1.5 opacity-70">{contagem[filtro]}</span> : null}
        </button>
      ))}
    </div>
  );
}