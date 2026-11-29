import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const APP_URL = "https://magic-sync-care-flow.base44.app";
const FUSO = "America/Sao_Paulo";
const JANELA_MS = 24 * 3600 * 1000;
const ESPERA_MS = 4 * 3600 * 1000;
const LIMITE_ENVIOS = 30;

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

export const Route = createFileRoute("/api/confirmacoes/processar")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const base44 = context.getBase44().asServiceRole;
        if (String(globalThis.process?.env?.ENVIOS_PACIENTES || "").trim().toLowerCase() !== "ativo") {
          return Response.json({ pausado: true });
        }
        const agora = new Date();
        const agoraISO = agora.toISOString();

        const pacientes = asList(await base44.entities.Paciente.list({ limit: 500 }));
        const porId = new Map(pacientes.map((p) => [p.id, p]));
        const porNome = new Map(pacientes.map((p) => [(p.nome || "").toLowerCase(), p]));

        const candidatos = asList(
          await base44.entities.Atendimento.filter(
            {
              status: "Agendado",
              data_hora: {
                $gte: agoraISO,
                $lte: new Date(agora.getTime() + JANELA_MS).toISOString(),
              },
            },
            { sort: "data_hora", limit: 200 }
          )
        );

        let enviadas = 0;
        let semEmail = 0;
        let falhas = 0;
        let detalhe = "";

        for (const atendimento of candidatos) {
          if (enviadas + semEmail >= LIMITE_ENVIOS) break;
          if (atendimento.confirmacao_enviada_em) continue;

          const paciente =
            porId.get(atendimento.paciente_id) ||
            porNome.get((atendimento.paciente_nome || "").toLowerCase());
          const email = (paciente?.email || "").trim();
          const token = crypto.randomUUID().replace(/-/g, "");

          if (!email) {
            await base44.entities.Atendimento.update(atendimento.id, {
              confirmacao_token: token,
              confirmacao_enviada_em: agoraISO,
              alerta_confirmacao: true,
              alerta_confirmacao_em: agoraISO,
            });
            semEmail += 1;
            continue;
          }

          let resultado;
          try {
            resultado = await base44.integrations.Core.SendEmail({
              to: email,
              template_name: "ConfirmacaoAtendimento",
              variables: {
                primeiro_nome: primeiroNome(atendimento.paciente_nome),
                data: formatarData(atendimento.data_hora),
                hora: formatarHora(atendimento.data_hora),
                link_confirmacao: `${APP_URL}/api/confirmacao/${token}`,
              },
              category: "transactional",
            });
          } catch (erro) {
            falhas += 1;
            detalhe = String(erro?.message || erro).slice(0, 200);
            continue;
          }

          if (resultado?.success === false) {
            falhas += 1;
            continue;
          }

          await base44.entities.Atendimento.update(atendimento.id, {
            confirmacao_token: token,
            confirmacao_enviada_em: agoraISO,
          });
          enviadas += 1;
        }

        const semResposta = asList(
          await base44.entities.Atendimento.filter(
            {
              status: "Agendado",
              alerta_confirmacao: { $ne: true },
              data_hora: { $gte: agoraISO },
              confirmacao_enviada_em: {
                $lte: new Date(agora.getTime() - ESPERA_MS).toISOString(),
              },
            },
            { limit: 200 }
          )
        );

        if (semResposta.length) {
          await base44.entities.Atendimento.bulkUpdate(
            semResposta.map((a) => ({
              id: a.id,
              alerta_confirmacao: true,
              alerta_confirmacao_em: agoraISO,
            }))
          );
        }

        return Response.json({
          enviadas,
          alertas: semResposta.length,
          sem_email: semEmail,
          falhas,
          detalhe,
        });
      },
    },
  },
});