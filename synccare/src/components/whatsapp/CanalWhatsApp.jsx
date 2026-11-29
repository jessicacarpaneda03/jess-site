import { MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const AGENTE = "secretaria";

export default function CanalWhatsApp() {
  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
      <div className="flex gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <div>
          <p className="font-display text-base leading-snug">Canal oficial do WhatsApp Business</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Conecte o número da clínica uma única vez. Depois disso as conversas dos pacientes chegam
            organizadas neste painel e os follow-ups e documentos que você envia saem por esse número.
          </p>
        </div>
      </div>
      <Button asChild className="mt-4 w-full shrink-0 sm:mt-0 sm:w-auto">
        <a href={base44.agents.getWhatsAppConnectURL(AGENTE)} target="_blank" rel="noreferrer">
          <MessageCircle className="mr-2 h-4 w-4" strokeWidth={1.7} />
          Conectar número da clínica
        </a>
      </Button>
    </section>
  );
}