import { cn } from "@/lib/utils";

const TONS = {
  ok: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  warn: "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100",
  neutral: "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
};

export default function BotaoAcao({ tone = "neutral", className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50",
        TONS[tone],
        className
      )}
      {...props}
    />
  );
}