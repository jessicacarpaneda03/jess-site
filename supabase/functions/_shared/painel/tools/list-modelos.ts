import { defineTool } from "@lovable.dev/mcp-js";
import { runPanelTool, type PainelAccess } from "../access";

export function createPainelListModelosTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_list_modelos",
    title: "Listar modelos do painel",
    description: "Lista os modelos de documentos e mensagens pertencentes ao usuário autenticado.",
    inputSchema: {},
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    handler: async (_args, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_list_modelos", acao: "leitura" }, async ({ db, ownerId }) => {
        const { data, error } = await db
          .from("painel_modelos")
          .select("id,titulo,tipo,conteudo,created_at,updated_at")
          .eq("owner_id", ownerId)
          .order("titulo", { ascending: true });
        if (error) throw error;
        return { count: data?.length ?? 0, items: data ?? [] };
      }),
  });
}

export default createPainelListModelosTool();
