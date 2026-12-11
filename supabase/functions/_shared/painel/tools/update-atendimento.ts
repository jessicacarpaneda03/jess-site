import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { runPanelTool, type PainelAccess } from "../access";
import { atendimentoListFields, atendimentoUpdateShape, withoutUndefined } from "../schemas";

export function createPainelUpdateAtendimentoTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_update_atendimento",
    title: "Atualizar atendimento do painel",
    description: "Atualiza campos permitidos de um atendimento do usuário autenticado. Não permite trocar proprietário nem excluir registros.",
    inputSchema: { id: z.string().uuid(), ...atendimentoUpdateShape },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    handler: async ({ id, ...input }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_update_atendimento", acao: "escrita", alvoId: id }, async ({ db, ownerId }) => {
        const dados = withoutUndefined(input);
        if (Object.keys(dados).length === 0) throw new Error("Informe ao menos um campo para atualizar.");
        const { data, error } = await db
          .from("painel_atendimentos")
          .update(dados)
          .eq("id", id)
          .eq("owner_id", ownerId)
          .select(`${atendimentoListFields},data_pagamento,forma_pagamento,regime,nota_emitida,nota_numero,observacoes,created_at,updated_at`)
          .single();
        if (error) throw error;
        return { atendimento: data };
      }),
  });
}

export default createPainelUpdateAtendimentoTool();
