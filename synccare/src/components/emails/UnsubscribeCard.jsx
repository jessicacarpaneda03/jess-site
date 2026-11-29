import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, MailX } from "lucide-react";
import { Button } from "@/components/ui/button";

const TEXTOS = {
  carregando: { titulo: "Processando…", texto: "Estamos cancelando sua inscrição." },
  ok: { titulo: "Inscrição cancelada", texto: "Você não vai mais receber nossos e-mails de comunicação. E-mails essenciais, como confirmações de consulta e redefinição de senha, continuam chegando." },
  invalido: { titulo: "Link inválido", texto: "Este link de cancelamento não é válido ou já expirou." },
  erro: { titulo: "Não foi possível concluir", texto: "Algo deu errado. Tente novamente em instantes." },
};

export default function UnsubscribeCard() {
  const [estado, setEstado] = useState("carregando");
  const [preview, setPreview] = useState(false);

  async function enviar() {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    const emPreview = window.self !== window.top || /^preview(-sandbox)?--/.test(location.hostname);
    if (!token) {
      if (emPreview) {
        setPreview(true);
        setEstado("ok");
      } else setEstado("invalido");
      return;
    }
    setEstado("carregando");
    const res = await fetch("/api/app-emails/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).catch(() => null);
    setEstado(res?.ok ? "ok" : res?.status === 400 ? "invalido" : "erro");
  }

  useEffect(() => {
    enviar();
  }, []);

  const Icone = estado === "ok" ? CheckCircle2 : estado === "carregando" ? Loader2 : MailX;
  const { titulo, texto } = TEXTOS[estado];

  return (
    <div className="w-full max-w-md rounded-3xl border border-border/70 bg-card p-8 text-center">
      {preview && (
        <span className="mb-4 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
          Preview
        </span>
      )}
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
        <Icone className={estado === "carregando" ? "h-6 w-6 animate-spin" : "h-6 w-6"} strokeWidth={1.7} />
      </div>
      <h1 className="mt-5 font-display text-2xl">{titulo}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{texto}</p>
      {estado === "erro" && (
        <Button className="mt-6" onClick={enviar}>Tentar novamente</Button>
      )}
    </div>
  );
}