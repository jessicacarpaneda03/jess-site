import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { runPanelTool, type PainelAccess } from "../access";
import { followupStatus } from "../schemas";

export function createPainelUpdateFollowupStatusTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_update_followup_status",
    title: "Atualizar status de follow-up",
    description: "Atualiza status e, opcionalmente, a mensagem de um follow-up do usuário autenticado. Marca enviado_em ao usar Enviado; nunca envia mensagens.",
    inputSchema: {
      id: z.string().uuid(),
      status: followupStatus,
      mensagem: z.string().trim().min(1).max(10000).optional(),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    handler: async ({ id, status, mensagem }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_update_followup_status", acao: "escrita", alvoId: id }, async ({ db, ownerId }) => {
        const dados: { status: "Pendente" | "Enviado" | "Ignorado"; mensagem?: string; enviado_em?: string } = { status };
        if (mensagem !== undefined) dados.mensagem = mensagem;
        if (status === "Enviado") dados.enviado_em = new Date().toISOString();
        const { data, error } = await db
          .from("painel_followups")
          .update(dados)
          .eq("id", id)
          .eq("owner_id", ownerId)
          .select("id,atendimento_id,marco,mensagem,status,enviado_em,created_at,updated_at")
          .single();
        if (error) throw error;
        return { followup: data };
      }),
  });
}

export default createPainelUpdateFollowupStatusTool();
