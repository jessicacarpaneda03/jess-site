import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { runPanelTool, type PainelAccess } from "../access";
import { atendimentoListFields } from "../schemas";

export function createPainelGetAtendimentoTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_get_atendimento",
    title: "Detalhar atendimento do painel",
    description: "Retorna um atendimento do usuário autenticado pelo ID, incluindo observações administrativas.",
    inputSchema: { id: z.string().uuid() },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    handler: async ({ id }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_get_atendimento", acao: "leitura", alvoId: id }, async ({ db, ownerId }) => {
        const { data, error } = await db
          .from("painel_atendimentos")
          .select(`${atendimentoListFields},data_pagamento,forma_pagamento,regime,nota_emitida,nota_numero,observacoes,created_at,updated_at`)
          .eq("id", id)
          .eq("owner_id", ownerId)
          .single();
        if (error) throw error;
        return { atendimento: data };
      }),
  });
}

export default createPainelGetAtendimentoTool();
