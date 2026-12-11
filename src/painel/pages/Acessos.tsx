import { useCallback, useEffect, useState } from "react";
import { Copy, KeyRound, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { db } from "../db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ApiKeyRow = {
  id: string;
  nome: string;
  prefixo: string;
  escopo: "leitura";
  criado_em: string;
  revogada_em: string | null;
  ultimo_uso: string | null;
};

type AcessoRow = {
  id: string;
  cliente: string | null;
  ferramenta: string;
  alvo_id: string | null;
  acao: "leitura" | "escrita";
  criado_em: string;
};

function randomKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const encoded = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return `djp_${encoded}`;
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const dateTime = (value: string | null) => (value ? new Date(value).toLocaleString("pt-BR") : "Nunca");

export default function Acessos() {
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [acessos, setAcessos] = useState<AcessoRow[]>([]);
  const [nome, setNome] = useState("");
  const [novaChave, setNovaChave] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [keysResult, acessosResult] = await Promise.all([
      db.from("painel_api_keys").select("id,nome,prefixo,escopo,criado_em,revogada_em,ultimo_uso").order("criado_em", { ascending: false }),
      db.from("painel_ai_acessos").select("id,cliente,ferramenta,alvo_id,acao,criado_em").order("criado_em", { ascending: false }).limit(100),
    ]);
    if (keysResult.error) toast.error(keysResult.error.message);
    else setKeys((keysResult.data ?? []) as ApiKeyRow[]);
    if (acessosResult.error) toast.error(acessosResult.error.message);
    else setAcessos((acessosResult.data ?? []) as AcessoRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createKey(event: React.FormEvent) {
    event.preventDefault();
    const normalizedName = nome.trim();
    if (!normalizedName) return;
    setCreating(true);
    try {
      const plaintext = randomKey();
      const { error } = await db.from("painel_api_keys").insert({
        nome: normalizedName,
        key_hash: await sha256(plaintext),
        prefixo: plaintext.slice(0, 16),
        escopo: "leitura",
      });
      if (error) throw error;
      setNovaChave(plaintext);
      setNome("");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível criar a chave.");
    } finally {
      setCreating(false);
    }
  }

  async function revokeKey(key: ApiKeyRow) {
    if (!window.confirm(`Revogar a chave “${key.nome}”? Essa ação impede novos acessos imediatamente após a publicação da função.`)) return;
    const { error } = await db
      .from("painel_api_keys")
      .update({ revogada_em: new Date().toISOString() })
      .eq("id", key.id)
      .is("revogada_em", null);
    if (error) toast.error(error.message);
    else {
      toast.success("Chave revogada.");
      await load();
    }
  }

  async function copyKey() {
    if (!novaChave) return;
    await navigator.clipboard.writeText(novaChave);
    toast.success("Chave copiada.");
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Acessos de IA</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Crie chaves somente leitura para AIs sem OAuth e acompanhe os acessos das ferramentas do painel.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="mr-2 h-4 w-4" /> Atualizar
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><KeyRound className="h-5 w-5" /> Nova chave de API</CardTitle>
          <CardDescription>
            Endpoint MCP somente leitura: <code>/functions/v1/mcp-api-key</code>. Envie a chave no cabeçalho <code>x-api-key</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={createKey} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="key-name">Nome da AI ou integração</Label>
              <Input id="key-name" value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Ex.: ChatGPT leitura" maxLength={100} required />
            </div>
            <Button type="submit" disabled={creating || !nome.trim()}>{creating ? "Criando..." : "Criar chave"}</Button>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="font-display text-xl">Minhas chaves</h2>
        {!loading && keys.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma chave criada.</p> : null}
        <div className="grid gap-3">
          {keys.map((key) => (
            <Card key={key.id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{key.nome}</p>
                    <Badge variant={key.revogada_em ? "outline" : "secondary"}>{key.revogada_em ? "Revogada" : "Ativa"}</Badge>
                    <Badge variant="outline">Somente leitura</Badge>
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{key.prefixo}…</p>
                  <p className="mt-1 text-xs text-muted-foreground">Criada em {dateTime(key.criado_em)} · Último uso: {dateTime(key.ultimo_uso)}</p>
                </div>
                {!key.revogada_em ? <Button variant="outline" size="sm" onClick={() => void revokeKey(key)}>Revogar</Button> : null}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h2 className="font-display text-xl">Últimos 100 acessos</h2>
        </div>
        {!loading && acessos.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum acesso registrado ainda.</p> : null}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr><th className="p-3 font-medium">Quando</th><th className="p-3 font-medium">Cliente</th><th className="p-3 font-medium">Ferramenta</th><th className="p-3 font-medium">Ação</th><th className="p-3 font-medium">Registro</th></tr>
                </thead>
                <tbody>
                  {acessos.map((acesso) => (
                    <tr key={acesso.id} className="border-b border-border last:border-0">
                      <td className="whitespace-nowrap p-3 text-xs">{dateTime(acesso.criado_em)}</td>
                      <td className="max-w-48 truncate p-3 font-mono text-xs" title={acesso.cliente ?? ""}>{acesso.cliente ?? "OAuth"}</td>
                      <td className="p-3 font-mono text-xs">{acesso.ferramenta}</td>
                      <td className="p-3"><Badge variant={acesso.acao === "escrita" ? "secondary" : "outline"}>{acesso.acao}</Badge></td>
                      <td className="max-w-52 truncate p-3 font-mono text-xs text-muted-foreground" title={acesso.alvo_id ?? ""}>{acesso.alvo_id ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      <Dialog open={Boolean(novaChave)} onOpenChange={(open) => { if (!open) setNovaChave(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copie a chave agora</DialogTitle>
            <DialogDescription>Por segurança, ela não será mostrada novamente. Somente o hash fica salvo.</DialogDescription>
          </DialogHeader>
          <code className="break-all rounded-md bg-muted p-3 text-xs">{novaChave}</code>
          <Button onClick={() => void copyKey()}><Copy className="mr-2 h-4 w-4" /> Copiar chave</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
