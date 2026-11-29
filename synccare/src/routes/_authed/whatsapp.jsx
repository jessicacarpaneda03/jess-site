import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import CanalWhatsApp from "@/components/whatsapp/CanalWhatsApp";
import ConversaLista from "@/components/whatsapp/ConversaLista";
import ConversaThread from "@/components/whatsapp/ConversaThread";
import NovaConversaDialog from "@/components/whatsapp/NovaConversaDialog";
import { asList, useAsync } from "@/lib/queries";

const AGENTE = "secretaria";

export const Route = createFileRoute("/_authed/whatsapp")({
  validateSearch: (search) => ({
    conversa: typeof search.conversa === "string" ? search.conversa : undefined,
  }),
  component: WhatsAppPage,
  head: () => ({ meta: [{ title: "WhatsApp · Dra. Jéssica" }] }),
});

function WhatsAppPage() {
  const { conversa } = Route.useSearch();
  const [ativa, setAtiva] = useState(conversa || null);

  useEffect(() => {
    if (conversa) setAtiva(conversa);
  }, [conversa]);
  const { data, loading, reload } = useAsync(
    () => base44.agents.listConversations({ agent_name: AGENTE }),
    []
  );
  const conversas = asList(data);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-accent">
            Atendimento
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight">WhatsApp</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Responda aos pacientes como você mesma e deixe o sistema sugerir horários e lembrar as consultas. Quem confirma a agenda é você.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={reload}>
            <RefreshCw className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Atualizar
          </Button>
          <NovaConversaDialog
            agentName={AGENTE}
            onCriada={(id) => {
              reload();
              setAtiva(id);
            }}
          />
        </div>
      </header>

      <CanalWhatsApp />

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <ConversaLista
          conversas={conversas}
          carregando={loading}
          ativaId={ativa}
          onSelect={setAtiva}
        />
        <ConversaThread conversaId={ativa} onVoltar={() => setAtiva(null)} onAtualizar={reload} />
      </div>
    </div>
  );
}