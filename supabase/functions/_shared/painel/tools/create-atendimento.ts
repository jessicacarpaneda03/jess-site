import { defineTool } from "@lovable.dev/mcp-js";
import { runPanelTool, type PainelAccess } from "../access";
import { atendimentoCreateShape, atendimentoListFields, withoutUndefined } from "../schemas";

export function createPainelCreateAtendimentoTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_create_atendimento",
    title: "Criar atendimento do painel",
    description: "Cria um atendimento para o usuário autenticado, respeitando os campos e valores permitidos do painel. Não envia mensagens.",
    inputSchema: atendimentoCreateShape,
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    handler: async (input, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_create_atendimento", acao: "escrita" }, async ({ db, ownerId }) => {
        const dados = withoutUndefined(input);
        const { data, error } = await db
          .from("painel_atendimentos")
          .insert({ ...dados, owner_id: ownerId })
          .select(`${atendimentoListFields},data_pagamento,forma_pagamento,regime,nota_emitida,nota_numero,observacoes,created_at,updated_at`)
          .single();
        if (error) throw error;
        return { atendimento: data };
      }),
  });
}

export default createPainelCreateAtendimentoTool();
