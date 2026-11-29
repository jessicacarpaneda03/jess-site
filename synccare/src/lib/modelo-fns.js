import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { conversaDoPaciente } from "@/lib/whatsapp-fns";

const LIMITE = 4000;

// Envia o documento preenchido na conversa de WhatsApp do paciente.
export const enviarDocumentoWhatsApp = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      pacienteNome: z.string().min(1).max(160),
      pacienteTelefone: z.string().max(40).optional(),
      titulo: z.string().min(1).max(200),
      texto: z.string().min(1).max(8000),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const conversa = await conversaDoPaciente(base44, data.pacienteNome, data.pacienteTelefone);

    const corpo =
      data.texto.trim().length > LIMITE
        ? `${data.texto.trim().slice(0, LIMITE)}…`
        : data.texto.trim();

    await base44.agents.addMessage(conversa, {
      role: "assistant",
      content: `${data.titulo}\n\n${corpo}`,
    });

    return { ok: true, conversaId: conversa.id };
  });