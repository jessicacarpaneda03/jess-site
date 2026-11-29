import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  default: "border-border/70 bg-card",
  dark: "border-transparent bg-primary text-primary-foreground",
  accent: "border-accent/20 bg-accent/[0.08]",
};

export default function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  delta,
  deltaInvertido = false,
}) {
  const dark = tone === "dark";
  const temDelta = delta !== null && delta !== undefined && Number.isFinite(delta);
  const bom = temDelta ? (deltaInvertido ? delta <= 0 : delta >= 0) : true;
  const IconeDelta = delta >= 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <div
      className={cn(
        "rounded-3xl border p-5 transition-shadow duration-300 hover:shadow-[0_24px_50px_-38px_rgba(20,40,35,0.7)]",
        TONES[tone]
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            "text-[10px] font-medium uppercase tracking-[0.18em]",
            dark ? "text-primary-foreground/65" : "text-muted-foreground"
          )}
        >
          {label}
        </p>
        {Icon ? <Icon className="h-4 w-4 opacity-50" strokeWidth={1.6} /> : null}
      </div>
      <p className="mt-4 font-display text-[1.75rem] leading-none tracking-tight">{value}</p>
      {temDelta || hint ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
          {temDelta ? (
            <span
              title="Variação em relação ao mês anterior"
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium tabular-nums",
                dark
                  ? "bg-primary-foreground/10 text-primary-foreground/85"
                  : bom
                    ? "bg-primary/[0.08] text-primary"
                    : "bg-destructive/10 text-destructive"
              )}
            >
              <IconeDelta className="h-3 w-3" strokeWidth={2.2} />
              {Math.abs(delta)}%
            </span>
          ) : null}
          {hint ? (
            <span className={dark ? "text-primary-foreground/65" : "text-muted-foreground"}>
              {hint}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}