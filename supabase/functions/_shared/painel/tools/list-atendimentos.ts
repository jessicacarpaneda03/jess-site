import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { runPanelTool, type PainelAccess } from "../access";
import { atendimentoListFields, atendimentoStatus, dateInput, limitInput } from "../schemas";

export function createPainelListAtendimentosTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_list_atendimentos",
    title: "Listar atendimentos do painel",
    description: "Lista atendimentos do usuário autenticado, com filtros de período, status e paciente. Não retorna observações.",
    inputSchema: {
      de: dateInput.optional().describe("Data inicial YYYY-MM-DD, inclusive."),
      ate: dateInput.optional().describe("Data final YYYY-MM-DD, inclusive."),
      status: atendimentoStatus.optional(),
      paciente_id: z.string().uuid().optional(),
      limit: limitInput,
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    handler: async ({ de, ate, status, paciente_id, limit }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_list_atendimentos", acao: "leitura" }, async ({ db, ownerId }) => {
        let query = db
          .from("painel_atendimentos")
          .select(atendimentoListFields)
          .eq("owner_id", ownerId)
          .order("data_hora", { ascending: false })
          .limit(limit);
        if (de) query = query.gte("data_hora", `${de}T00:00:00.000Z`);
        if (ate) query = query.lte("data_hora", `${ate}T23:59:59.999Z`);
        if (status) query = query.eq("status", status);
        if (paciente_id) query = query.eq("paciente_id", paciente_id);
        const { data, error } = await query;
        if (error) throw error;
        return { count: data?.length ?? 0, items: data ?? [] };
      }),
  });
}

export default createPainelListAtendimentosTool();
