import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ToolContext } from "@lovable.dev/mcp-js";

export type PainelAccess = {
  db: SupabaseClient;
  ownerId: string;
  cliente: string;
  viaApiKey: boolean;
};

type RuntimeGlobals = typeof globalThis & {
  Deno?: { env?: { get?: (name: string) => string | undefined } };
  process?: { env?: Record<string, string | undefined> };
};

function runtimeEnv(name: string): string | undefined {
  const runtime = globalThis as RuntimeGlobals;
  return runtime.Deno?.env?.get?.(name) ?? runtime.process?.env?.[name];
}

function configuredEnv(names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = runtimeEnv(name)?.trim();
    if (value) return value;
  }
  return undefined;
}

function projectUrl(): string {
  const url = configuredEnv(["SUPABASE_URL", "VITE_SUPABASE_URL"]);
  if (!url) throw new Error("SUPABASE_URL não configurado.");
  return url;
}

function publishableKey(): string {
  const direct = configuredEnv(["SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY"]);
  if (direct) return direct;
  const keyset = runtimeEnv("SUPABASE_PUBLISHABLE_KEYS");
  if (keyset) {
    try {
      const parsed: unknown = JSON.parse(keyset);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const keys = parsed as Record<string, unknown>;
        const key = [keys.default, ...Object.values(keys)]
          .find((value): value is string => typeof value === "string" && value.trim().startsWith("sb_publishable_"))
          ?.trim();
        if (key) return key;
      }
    } catch {
      // A legacy key may still be available when the dictionary is malformed.
    }
  }
  const legacy = configuredEnv(["SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY"]);
  if (legacy) return legacy;
  throw new Error("Chave pública do banco não configurada.");
}

function userAccess(ctx: ToolContext): PainelAccess | null {
  const ownerId = ctx.getUserId();
  const token = ctx.getToken();
  if (!ctx.isAuthenticated() || !ownerId || !token) return null;
  const db = createClient(projectUrl(), publishableKey(), {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return {
    db,
    ownerId,
    cliente: ctx.getClientId() ?? ctx.getUserEmail() ?? "oauth",
    viaApiKey: false,
  };
}

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return error instanceof Error ? error.message : String(error);
}

function toolError(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

export async function runPanelTool(
  ctx: ToolContext,
  boundAccess: PainelAccess | undefined,
  meta: { ferramenta: string; acao: "leitura" | "escrita"; alvoId?: string | null },
  operation: (access: PainelAccess) => Promise<unknown>,
) {
  const access = boundAccess ?? userAccess(ctx);
  if (!access) return toolError("Não autenticado.");
  if (access.viaApiKey && meta.acao !== "leitura") return toolError("Chaves de API permitem apenas leitura.");

  const { error: auditError } = await access.db.from("painel_ai_acessos").insert({
    owner_id: access.ownerId,
    cliente: access.cliente,
    ferramenta: meta.ferramenta,
    alvo_id: meta.alvoId ?? null,
    acao: meta.acao,
  });
  if (auditError) return toolError(`Não foi possível registrar a auditoria: ${auditError.message}`);

  try {
    const result = await operation(access);
    return { content: [{ type: "text" as const, text: JSON.stringify(result ?? null) }] };
  } catch (error) {
    return toolError(errorMessage(error));
  }
}
