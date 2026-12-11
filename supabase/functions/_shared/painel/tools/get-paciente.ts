import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { runPanelTool, type PainelAccess } from "../access";
import { atendimentoListFields } from "../schemas";

export function createPainelGetPacienteTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_get_paciente",
    title: "Detalhar paciente do painel",
    description: "Retorna um paciente do usuário autenticado e seus últimos dez atendimentos.",
    inputSchema: { id: z.string().uuid() },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    handler: async ({ id }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_get_paciente", acao: "leitura", alvoId: id }, async ({ db, ownerId }) => {
        const { data: paciente, error: pacienteError } = await db
          .from("painel_pacientes")
          .select("id,nome,telefone,email,cpf,data_nascimento,cidade,valor_consulta,frequencia,plano_id,ativo,observacoes,created_at,updated_at")
          .eq("id", id)
          .eq("owner_id", ownerId)
          .single();
        if (pacienteError) throw pacienteError;
        const { data: atendimentos, error: atendimentosError } = await db
          .from("painel_atendimentos")
          .select(atendimentoListFields)
          .eq("paciente_id", id)
          .eq("owner_id", ownerId)
          .order("data_hora", { ascending: false })
          .limit(10);
        if (atendimentosError) throw atendimentosError;
        return { paciente, ultimos_atendimentos: atendimentos ?? [] };
      }),
  });
}

export default createPainelGetPacienteTool();
