import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { runPanelTool, type PainelAccess } from "../access";
import { limitInput } from "../schemas";

export function createPainelListPacientesTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_list_pacientes",
    title: "Listar pacientes do painel",
    description: "Lista pacientes do usuário autenticado, com busca por nome e filtro de ativo.",
    inputSchema: {
      search: z.string().max(120).optional().describe("Trecho do nome do paciente."),
      ativo: z.boolean().optional(),
      limit: limitInput,
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    handler: async ({ search, ativo, limit }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_list_pacientes", acao: "leitura" }, async ({ db, ownerId }) => {
        let query = db
          .from("painel_pacientes")
          .select("id,nome,telefone,email,cpf,data_nascimento,cidade,valor_consulta,frequencia,plano_id,ativo,created_at,updated_at")
          .eq("owner_id", ownerId)
          .order("nome", { ascending: true })
          .limit(limit);
        const term = search?.trim().replace(/[%_]/g, "");
        if (term) query = query.ilike("nome", `%${term}%`);
        if (ativo !== undefined) query = query.eq("ativo", ativo);
        const { data, error } = await query;
        if (error) throw error;
        return { count: data?.length ?? 0, items: data ?? [] };
      }),
  });
}

export default createPainelListPacientesTool();
