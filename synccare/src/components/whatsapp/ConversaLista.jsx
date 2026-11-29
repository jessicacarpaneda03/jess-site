import { MessageCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function ConversaLista({ conversas, carregando, ativaId, onSelect }) {
  return (
    <aside
      className={cn(
        "rounded-3xl border border-border/80 bg-card p-2",
        ativaId ? "hidden lg:block" : "block"
      )}
    >
      {carregando ? (
        <div className="space-y-2 p-2">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      ) : conversas.length ? (
        <div className="max-h-[560px] space-y-1 overflow-y-auto">
          {conversas.map((conversa) => (
            <button
              key={conversa.id}
              type="button"
              onClick={() => onSelect(conversa.id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors",
                conversa.id === ativaId
                  ? "bg-secondary/70 text-foreground"
                  : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
              )}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">
                  {conversa.metadata?.name || "Paciente"}
                </span>
                <span className="block text-[11px] text-muted-foreground">WhatsApp</span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="p-4 text-[11px] leading-relaxed text-muted-foreground">
          Nenhuma conversa ainda. Toque em “Conectar WhatsApp” e envie uma mensagem para começar.
        </p>
      )}
    </aside>
  );
}