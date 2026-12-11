import { createClient } from "@supabase/supabase-js";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { defineMcp } from "@lovable.dev/mcp-js";
import { createMcpProtocolHandler } from "@lovable.dev/mcp-js/protocols/mcp";
import { createPainelListAtendimentosTool } from "../_shared/painel/tools/list-atendimentos.ts";
import { createPainelGetAtendimentoTool } from "../_shared/painel/tools/get-atendimento.ts";
import { createPainelListPacientesTool } from "../_shared/painel/tools/list-pacientes.ts";
import { createPainelGetPacienteTool } from "../_shared/painel/tools/get-paciente.ts";
import { createPainelListFollowupsTool } from "../_shared/painel/tools/list-followups.ts";
import { createPainelResumoFinanceiroTool } from "../_shared/painel/tools/resumo-financeiro.ts";
import { createPainelListModelosTool } from "../_shared/painel/tools/list-modelos.ts";

const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" };

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), { status, headers: jsonHeaders });
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const apiKey = request.headers.get("x-api-key")?.trim();
  if (!apiKey) return jsonError("Informe o cabeçalho x-api-key.", 401);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceRoleKey) return jsonError("Configuração do servidor indisponível.", 500);

  const admin = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const keyHash = await sha256(apiKey);
  const { data: keyRow, error: keyError } = await admin
    .from("painel_api_keys")
    .select("id,owner_id,prefixo,escopo")
    .eq("key_hash", keyHash)
    .eq("escopo", "leitura")
    .is("revogada_em", null)
    .maybeSingle();
  if (keyError) return jsonError("Não foi possível validar a chave.", 500);
  if (!keyRow) return jsonError("Chave inválida ou revogada.", 401);

  const { error: usageError } = await admin
    .from("painel_api_keys")
    .update({ ultimo_uso: new Date().toISOString() })
    .eq("id", keyRow.id)
    .eq("owner_id", keyRow.owner_id);
  if (usageError) return jsonError("Não foi possível registrar o uso da chave.", 500);

  const access = {
    db: admin,
    ownerId: keyRow.owner_id,
    cliente: `api-key:${keyRow.prefixo}`,
    viaApiKey: true,
  };
  const mcp = defineMcp({
    name: "dra-jessica-mcp",
    title: "Dra. Jéssica — Painel (somente leitura)",
    version: "0.3.0",
    instructions: "Ferramentas somente leitura do painel, limitadas ao proprietário da chave. Nenhuma ferramenta envia mensagens ou altera dados.",
    tools: [
      createPainelListAtendimentosTool(access),
      createPainelGetAtendimentoTool(access),
      createPainelListPacientesTool(access),
      createPainelGetPacienteTool(access),
      createPainelListFollowupsTool(access),
      createPainelResumoFinanceiroTool(access),
      createPainelListModelosTool(access),
    ],
  });
  return createMcpProtocolHandler(mcp, { resourcePath: "/functions/v1/mcp-api-key" })(request);
});
