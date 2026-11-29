import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { dataCurta } from "@/lib/format";
import { cn } from "@/lib/utils";

const ESTILO = {
  Enviado: "bg-blue-50 text-blue-700 border-blue-200/70",
  Respondido: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  "Contato telefônico": "bg-amber-50 text-amber-700 border-amber-200/70",
  Concluído: "bg-muted text-muted-foreground border-border",
};

export default function RevisaoLinha({ revisao, onStatus }) {
  const status = revisao.status || "Enviado";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border/60 px-6 py-4 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{revisao.paciente_nome}</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {revisao.email || revisao.telefone || "sem contato"} ·{" "}
          {revisao.dias_sem_atendimento ?? "—"} dias sem consulta
          {revisao.enviado_em ? ` · e-mail em ${dataCurta(revisao.enviado_em)}` : ""}
        </p>
      </div>

      <span
        className={cn(
          "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
          ESTILO[status] || ESTILO.Concluído
        )}
      >
        {status}
      </span>

      <div className="flex items-center gap-2">
        {revisao.mensagem ? (
          <Button
            size="sm"
            variant="ghost"
            title={revisao.mensagem}
            onClick={() => {
              navigator.clipboard.writeText(revisao.mensagem);
              toast.success("Mensagem copiada para enviar no WhatsApp.");
            }}
          >
            <Copy className="h-3.5 w-3.5" strokeWidth={1.8} />
            Copiar
          </Button>
        ) : null}
        {status === "Enviado" ? (
          <Button size="sm" variant="outline" onClick={() => onStatus("Respondido")}>
            Respondeu
          </Button>
        ) : null}
        {status === "Contato telefônico" ? (
          <Button size="sm" variant="outline" onClick={() => onStatus("Concluído")}>
            Ligação feita
          </Button>
        ) : null}
        {status === "Enviado" || status === "Contato telefônico" ? (
          <Button size="sm" variant="ghost" onClick={() => onStatus("Concluído")}>
            Encerrar
          </Button>
        ) : null}
      </div>
    </div>
  );
}