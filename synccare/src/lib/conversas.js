import { base44 } from "@/api/base44Client";

const AGENTE = "secretaria";

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

// Devolve a conversa já aberta com o paciente ou cria uma nova.
export async function abrirConversaComPaciente(nome) {
  const alvo = (nome || "").trim();
  if (!alvo) throw new Error("Paciente sem nome");

  const conversas = asList(await base44.agents.listConversations({ agent_name: AGENTE }));
  const existente = conversas.find(
    (conversa) =>
      (conversa.metadata?.name || "").trim().toLowerCase() === alvo.toLowerCase()
  );

  if (existente) return existente.id;

  const criada = await base44.agents.createConversation({
    agent_name: AGENTE,
    metadata: { name: alvo, description: `Atendimento de ${alvo}` },
  });

  return criada?.id;
}