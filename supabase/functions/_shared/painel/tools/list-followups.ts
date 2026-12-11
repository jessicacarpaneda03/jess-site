import { defineTool } from "@lovable.dev/mcp-js";
import { runPanelTool, type PainelAccess } from "../access";
import { followupMarco, followupStatus, limitInput } from "../schemas";

export function createPainelListFollowupsTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_list_followups",
    title: "Listar follow-ups do painel",
    description: "Lista follow-ups do usuário autenticado, incluindo nome do paciente e data do atendimento. Não envia mensagens.",
    inputSchema: {
      status: followupStatus.optional(),
      marco: followupMarco.optional(),
      limit: limitInput,
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    handler: async ({ status, marco, limit }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_list_followups", acao: "leitura" }, async ({ db, ownerId }) => {
        let query = db
          .from("painel_followups")
          .select("id,atendimento_id,marco,mensagem,status,enviado_em,created_at,updated_at,atendimento:painel_atendimentos!inner(paciente_nome,data_hora,owner_id)")
          .eq("owner_id", ownerId)
          .eq("painel_atendimentos.owner_id", ownerId)
          .order("created_at", { ascending: false })
          .limit(limit);
        if (status) query = query.eq("status", status);
        if (marco) query = query.eq("marco", marco);
        const { data, error } = await query;
        if (error) throw error;
        const items = (data ?? []).map(({ atendimento, ...followup }) => {
          const joined = Array.isArray(atendimento) ? atendimento[0] : atendimento;
          return {
            ...followup,
            paciente_nome: joined?.paciente_nome ?? null,
            data_hora: joined?.data_hora ?? null,
          };
        });
        return { count: items.length, items };
      }),
  });
}

export default createPainelListFollowupsTool();
