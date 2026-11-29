import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { enviarMensagemConversa } from "@/lib/whatsapp-fns";

export default function SugestoesDialog({
  aberto,
  onOpenChange,
  sugestoes = [],
  conversaId,
  titulo = "3 ideias de resposta",
}) {
  const enviar = useServerFn(enviarMensagemConversa);
  const [enviando, setEnviando] = useState(null);

  const mandar = async (texto, indice) => {
    if (!conversaId) return;
    setEnviando(indice);
    try {
      await enviar({ data: { conversaId, texto } });
      toast.success("Mensagem enviada.");
      onOpenChange?.(false);
    } catch (erro) {
      toast.error("Não foi possível enviar a mensagem.");
    } finally {
      setEnviando(null);
    }
  };

  const copiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Resposta copiada.");
    } catch (erro) {
      toast.error("Não foi possível copiar a resposta.");
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.8} />
            {titulo}
          </DialogTitle>
          <DialogDescription>
            Escritas na sua voz, em primeira pessoa. Revise, ajuste se quiser e envie com um clique.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {sugestoes.length ? (
            sugestoes.map((texto, indice) => (
              <div key={indice} className="rounded-xl border border-border/80 bg-secondary/30 p-3">
                <p className="text-sm leading-relaxed">{texto}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => mandar(texto, indice)}
                    disabled={enviando !== null}
                  >
                    <Send className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.8} />
                    {enviando === indice ? "Enviando…" : "Enviar agora"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => copiar(texto)}>
                    <Copy className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.7} />
                    Copiar
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma sugestão disponível agora.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}