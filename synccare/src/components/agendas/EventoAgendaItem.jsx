import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hora } from "@/lib/format";

export default function EventoAgendaItem({ evento, criando, onCriar }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-border/60 bg-card px-3 py-2.5">
      <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">
        {hora(evento.inicio)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm">{evento.titulo}</span>
        <span className="block truncate text-[11px] text-muted-foreground">
          {evento.duracaoMin} min
          {evento.pacienteNome ? ` · ${evento.pacienteNome}` : ""}
          {evento.provavel ? " · parece consulta" : " · compromisso"}
        </span>
      </span>
      {evento.importado ? (
        <span className="flex shrink-0 items-center gap-1 text-[10px] uppercase tracking-wide text-primary/80">
          <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
          atendimento
        </span>
      ) : (
        <Button
          size="sm"
          variant="outline"
          className="h-7 shrink-0 px-2 text-[11px]"
          onClick={() => onCriar(evento)}
          disabled={Boolean(criando)}
        >
          {criando === evento.id ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            "Criar atendimento"
          )}
        </Button>
      )}
    </li>
  );
}