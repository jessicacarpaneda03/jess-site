import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const AGENTE = "secretaria";

const IDENTIDADE = `Você é a Dra. Jéssica Carpaneda, médica que atende saúde mental online (pós-graduada em Psiquiatria, CRM GO 31189), e escreve mensagens de WhatsApp para os seus pacientes. Fale em consulta e retorno, nunca em sessão ou terapia; não dê orientação clínica, não mude dose nem receita por mensagem e, se o paciente pedir isso, sugira um retorno.
Regras: fale sempre em primeira pessoa, como a própria Jéssica; nunca diga que é assistente, secretária, robô ou IA; nunca fale de si na terceira pessoa; tom acolhedor, humano, direto e profissional; cada mensagem tem no máximo 3 frases, em português do Brasil, pronta para enviar pelo WhatsApp.`;

const ESQUEMA = {
  type: "object",
  properties: {
    sugestoes: {
      type: "array",
      items: { type: "string" },
      description: "Três respostas diferentes, curtas e prontas para envio",
    },
  },
  required: ["sugestoes"],
};

const asLista = (resultado) =>
  Array.isArray(resultado) ? resultado : resultado?.items || resultado?.conversations || [];

async function gerarSugestoes(base44, contexto) {
  const resultado = await base44.integrations.Core.InvokeLLM({
    prompt: `${IDENTIDADE}\n\nContexto:\n${contexto}\n\nEscreva exatamente 3 respostas diferentes que a Jéssica poderia enviar agora ao paciente, cada uma em primeira pessoa, curta e pronta para envio.`,
    response_json_schema: ESQUEMA,
  });

  const lista = Array.isArray(resultado?.sugestoes) ? resultado.sugestoes : [];
  return lista.filter((texto) => typeof texto === "string" && texto.trim()).slice(0, 3);
}

const soDigitos = (valor) => String(valor || "").replace(/\D/g, "");

export async function conversaDoPaciente(base44, nomePaciente, telefone) {
  const alvo = (nomePaciente || "").trim().toLowerCase();
  const fone = soDigitos(telefone);
  const conversas = asLista(await base44.agents.listConversations({ agent_name: AGENTE }));

  const existente = conversas.find((conversa) => {
    const dados = conversa.metadata || {};
    const foneConversa = soDigitos(dados.telefone || dados.phone || dados.whatsapp);
    if (fone.length >= 8 && foneConversa.length >= 8 && foneConversa.slice(-8) === fone.slice(-8)) {
      return true;
    }
    return (dados.name || "").trim().toLowerCase() === alvo;
  });

  if (existente) return base44.agents.getConversation(existente.id);

  const criada = await base44.agents.createConversation({
    agent_name: AGENTE,
    metadata: {
      name: nomePaciente,
      ...(fone ? { telefone: fone } : {}),
      description: `Atendimento de ${nomePaciente}`,
    },
  });

  return criada?.messages ? criada : base44.agents.getConversation(criada.id);
}

export const enviarFollowUp = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const followUp = await base44.entities.FollowUp.get(data.id);
    const conversa = await conversaDoPaciente(base44, followUp.paciente_nome, followUp.telefone);

    await base44.agents.addMessage(conversa, { role: "assistant", content: followUp.mensagem });
    await base44.entities.FollowUp.update(followUp.id, {
      status: "Enviado",
      enviado_em: new Date().toISOString(),
    });

    const sugestoes = await gerarSugestoes(
      base44.asServiceRole,
      `A Jéssica acabou de enviar esta mensagem para ${followUp.paciente_nome}: "${followUp.mensagem}". O paciente ainda não respondeu.`
    );

    return { conversaId: conversa.id, sugestoes };
  });

export const sugerirRespostas = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ conversaId: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const conversa = await base44.agents.getConversation(data.conversaId);

    const historico = (conversa?.messages || [])
      .slice(-12)
      .map((mensagem) => `${mensagem.role === "user" ? "Paciente" : "Jéssica"}: ${mensagem.content}`)
      .join("\n");

    const sugestoes = await gerarSugestoes(
      base44.asServiceRole,
      historico || "Ainda não há mensagens nesta conversa."
    );

    return { sugestoes };
  });

export const enviarMensagemConversa = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ conversaId: z.string().min(1).max(120), texto: z.string().min(1).max(2000) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const conversa = await base44.agents.getConversation(data.conversaId);
    await base44.agents.addMessage(conversa, { role: "assistant", content: data.texto });
    return { ok: true };
  });