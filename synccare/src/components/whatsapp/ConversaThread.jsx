import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import SugestoesDialog from "@/components/whatsapp/SugestoesDialog";
import { sugerirRespostas } from "@/lib/whatsapp-fns";
import MensagemBolha from "./MensagemBolha";

export default function ConversaThread({ conversaId, onVoltar, onAtualizar }) {
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [ideias, setIdeias] = useState([]);
  const [dialogoIdeias, setDialogoIdeias] = useState(false);
  const [gerandoIdeias, setGerandoIdeias] = useState(false);
  const sugerir = useServerFn(sugerirRespostas);
  const fim = useRef(null);

  useEffect(() => {
    if (!conversaId) return;
    let vivo = true;
    setCarregando(true);
    setMensagens([]);

    base44.agents.getConversation(conversaId).then((conversa) => {
      if (!vivo) return;
      setMensagens(conversa?.messages || []);
      setCarregando(false);
    });

    const unsubscribe = base44.agents.subscribeToConversation(conversaId, (dados) => {
      setMensagens(dados?.messages || []);
    });

    return () => {
      vivo = false;
      unsubscribe();
    };
  }, [conversaId]);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens]);

  const enviar = async () => {
    const conteudo = texto.trim();
    if (!conteudo || !conversaId || enviando) return;
    setEnviando(true);
    try {
      const conversa = await base44.agents.getConversation(conversaId);
      await base44.agents.addMessage(conversa, { role: "user", content: conteudo });
      setTexto("");
      onAtualizar?.();
    } finally {
      setEnviando(false);
    }
  };

  const pedirIdeias = async () => {
    if (!conversaId || gerandoIdeias) return;
    setGerandoIdeias(true);
    try {
      const resultado = await sugerir({ data: { conversaId } });
      setIdeias(resultado?.sugestoes || []);
      setDialogoIdeias(true);
    } catch (erro) {
      toast.error("Não foi possível gerar as ideias agora.");
    } finally {
      setGerandoIdeias(false);
    }
  };

  if (!conversaId) {
    return (
      <section className="grid min-h-[320px] place-items-center rounded-3xl border border-dashed border-border/80 bg-card px-6 py-10 text-center">
        <div>
          <p className="font-display text-lg">Escolha uma conversa</p>
          <p className="mt-1 text-sm text-muted-foreground">
            As mensagens dos pacientes aparecem aqui, com o histórico completo.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex min-h-[480px] flex-col overflow-hidden rounded-3xl border border-border/80 bg-card">
      <div className="flex items-center gap-2 border-b border-border/70 px-4 py-3">
        <button
          type="button"
          onClick={onVoltar}
          className="grid h-7 w-7 place-items-center rounded-full border border-border/80 text-muted-foreground lg:hidden"
          aria-label="Voltar para as conversas"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
        <p className="text-sm font-medium">Conversa</p>
        <Button
          size="sm"
          variant="outline"
          className="ml-auto"
          onClick={pedirIdeias}
          disabled={gerandoIdeias}
        >
          <Sparkles className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.7} />
          {gerandoIdeias ? "Pensando…" : "3 ideias de resposta"}
        </Button>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4">
        {carregando ? (
          <p className="text-[11px] text-muted-foreground">Carregando mensagens…</p>
        ) : mensagens.length ? (
          mensagens.map((mensagem, indice) => (
            <MensagemBolha key={mensagem.id || indice} mensagem={mensagem} />
          ))
        ) : (
          <p className="text-[11px] text-muted-foreground">Nenhuma mensagem nesta conversa.</p>
        )}
        <div ref={fim} />
      </div>

      <div className="flex items-end gap-2 border-t border-border/70 p-3">
        <Textarea
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key === "Enter" && !evento.shiftKey) {
              evento.preventDefault();
              enviar();
            }
          }}
          placeholder="Escreva para o paciente…"
          rows={2}
          className="min-h-[44px] resize-none rounded-xl"
        />
        <Button onClick={enviar} disabled={enviando || !texto.trim()} size="icon" aria-label="Enviar">
          <Send className="h-4 w-4" strokeWidth={1.8} />
        </Button>
      </div>

      <SugestoesDialog
        aberto={dialogoIdeias}
        onOpenChange={setDialogoIdeias}
        sugestoes={ideias}
        conversaId={conversaId}
      />
    </section>
  );
}