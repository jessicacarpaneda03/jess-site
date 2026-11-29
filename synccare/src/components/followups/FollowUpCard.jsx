import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Send, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import SugestoesDialog from "@/components/whatsapp/SugestoesDialog";
import { atualizarFollowUp } from "@/lib/server-fns";
import { enviarFollowUp } from "@/lib/whatsapp-fns";

const dataCurta = (valor) =>
  valor
    ? new Date(`${valor}T12:00:00Z`).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        timeZone: "UTC",
      })
    : "";

export default function FollowUpCard({ followUp, onAtualizar }) {
  const ignorarFn = useServerFn(atualizarFollowUp);
  const enviarWhats = useServerFn(enviarFollowUp);
  const [enviando, setEnviando] = useState(false);
  const [ignorando, setIgnorando] = useState(false);
  const [sugestoes, setSugestoes] = useState({ conversaId: null, lista: [] });
  const [dialogo, setDialogo] = useState(false);

  const enviar = async () => {
    setEnviando(true);
    try {
      const resultado = await enviarWhats({ data: { id: followUp.id } });
      setSugestoes({ conversaId: resultado.conversaId, lista: resultado.sugestoes || [] });
      setDialogo(true);
      toast.success("Mensagem enviada no WhatsApp.");
    } catch (erro) {
      toast.error("Não foi possível enviar agora.");
    } finally {
      setEnviando(false);
    }
  };

  const ignorar = async () => {
    setIgnorando(true);
    try {
      await ignorarFn({ data: { id: followUp.id, status: "Ignorado" } });
      toast.success("Follow-up ignorado.");
      onAtualizar?.();
    } catch (erro) {
      toast.error("Não foi possível atualizar o follow-up.");
    } finally {
      setIgnorando(false);
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(followUp.mensagem || "");
      toast.success("Mensagem copiada.");
    } catch (erro) {
      toast.error("Não foi possível copiar a mensagem.");
    }
  };

  const fecharSugestoes = (aberto) => {
    setDialogo(aberto);
    if (!aberto) onAtualizar?.();
  };

  return (
    <article className="rounded-2xl border border-border/80 bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium">{followUp.paciente_nome}</p>
          <Badge variant="secondary" className="rounded-full text-[10px]">
            {followUp.marco}
          </Badge>
        </div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          consulta de {dataCurta(followUp.data_atendimento)}
        </p>
      </div>

      <p className="mt-3 rounded-xl bg-secondary/40 px-3 py-2.5 text-sm leading-relaxed text-foreground">
        {followUp.mensagem}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={enviar} disabled={enviando || ignorando}>
          <Send className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.8} />
          {enviando ? "Enviando…" : "Enviar no WhatsApp"}
        </Button>
        <Button size="sm" variant="outline" onClick={copiar} disabled={enviando}>
          <Copy className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.7} />
          Copiar
        </Button>
        <Button size="sm" variant="ghost" onClick={ignorar} disabled={enviando || ignorando}>
          <X className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.8} />
          Ignorar
        </Button>
        {followUp.telefone ? (
          <span className="ml-auto text-[11px] text-muted-foreground">{followUp.telefone}</span>
        ) : null}
      </div>

      <SugestoesDialog
        aberto={dialogo}
        onOpenChange={fecharSugestoes}
        sugestoes={sugestoes.lista}
        conversaId={sugestoes.conversaId}
        titulo="Ideias de resposta para o paciente"
      />
    </article>
  );
}