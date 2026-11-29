import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const APP_URL = "https://magic-sync-care-flow.base44.app";
const FUSO = "America/Sao_Paulo";

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);
const primeiroNome = (nome = "") => nome.trim().split(/\s+/)[0] || "";

const formatarData = (iso) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date(iso));

const formatarHora = (iso) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

// Aviso de 4 horas sem confirmação, enviado por você na voz da Jéssica.
export const enviarAvisoConfirmacao = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    const base44 = context.getBase44().asServiceRole;
    const atendimento = await base44.entities.Atendimento.get(data.id);

    const pacientes = asList(await base44.entities.Paciente.list({ limit: 500 }));
    const paciente =
      pacientes.find((p) => p.id === atendimento.paciente_id) ||
      pacientes.find(
        (p) => (p.nome || "").toLowerCase() === (atendimento.paciente_nome || "").toLowerCase()
      );

    const email = (paciente?.email || "").trim();
    if (!email) return { ok: false, motivo: "sem_email" };

    const token = atendimento.confirmacao_token || crypto.randomUUID().replace(/-/g, "");

    let resultado;
    try {
      resultado = await base44.integrations.Core.SendEmail({
        to: email,
        template_name: "AvisoConfirmacaoPendente",
        variables: {
          primeiro_nome: primeiroNome(atendimento.paciente_nome),
          data: formatarData(atendimento.data_hora),
          hora: formatarHora(atendimento.data_hora),
          link_confirmacao: `${APP_URL}/api/confirmacao/${token}`,
        },
        category: "transactional",
      });
    } catch {
      return { ok: false, motivo: "envio" };
    }

    if (resultado?.success === false) {
      return { ok: false, motivo: resultado.reason || "envio" };
    }

    await base44.entities.Atendimento.update(atendimento.id, {
      confirmacao_token: token,
      alerta_confirmacao: false,
    });

    return { ok: true };
  });