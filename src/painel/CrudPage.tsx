import { useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { isoParaLocal } from "./format";
import { useExcluir, useSalvar, useTabela, type Row, type Tabela } from "./db";

export type Campo = {
  nome: string;
  rotulo: string;
  tipo?: "texto" | "textarea" | "numero" | "dinheiro" | "data" | "datahora" | "select" | "bool";
  opcoes?: { valor: string; rotulo: string }[];
  obrigatorio?: boolean;
  largo?: boolean;
};

export type Coluna<T> = { rotulo: string; render: (r: T) => ReactNode; classe?: string };

export const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const opcoes = (...v: string[]) => v.map((x) => ({ valor: x, rotulo: x }));

function valorInicial(c: Campo, v: unknown) {
  if (c.tipo === "datahora") return isoParaLocal(v as string);
  if (c.tipo === "bool") return Boolean(v);
  return v ?? "";
}

function converter(c: Campo, v: unknown) {
  if (c.tipo === "bool") return Boolean(v);
  if (v === "" || v === undefined) return c.tipo === "numero" || c.tipo === "dinheiro" ? 0 : null;
  if (c.tipo === "numero" || c.tipo === "dinheiro") return Number(v);
  if (c.tipo === "datahora") return new Date(v as string).toISOString();
  return v;
}

export function CampoForm({ c, valor, mudar }: { c: Campo; valor: unknown; mudar: (v: unknown) => void }) {
  const id = `campo-${c.nome}`;
  if (c.tipo === "bool")
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-primary" checked={Boolean(valor)} onChange={(e) => mudar(e.target.checked)} />
        {c.rotulo}
      </label>
    );
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{c.rotulo}</Label>
      {c.tipo === "textarea" ? (
        <Textarea id={id} rows={6} value={String(valor ?? "")} onChange={(e) => mudar(e.target.value)} />
      ) : c.tipo === "select" ? (
        <select id={id} className={selectClass} value={String(valor ?? "")} onChange={(e) => mudar(e.target.value)}>
          <option value="">—</option>
          {c.opcoes?.map((o) => (
            <option key={o.valor} value={o.valor}>{o.rotulo}</option>
          ))}
        </select>
      ) : (
        <Input
          id={id}
          required={c.obrigatorio}
          type={{ numero: "number", dinheiro: "number", data: "date", datahora: "datetime-local" }[c.tipo ?? ""] ?? "text"}
          step={c.tipo === "dinheiro" ? "0.01" : undefined}
          value={String(valor ?? "")}
          onChange={(e) => mudar(e.target.value)}
        />
      )}
    </div>
  );
}

type Props<T extends Row> = {
  tabela: Tabela;
  titulo: string;
  descricao?: string;
  campos: Campo[];
  colunas: Coluna<T>[];
  novo?: Partial<T>;
  filtro?: (r: T) => boolean;
  busca?: (r: T) => string;
  preparar?: (r: Partial<T>) => Partial<T>;
  acoes?: (r: T) => ReactNode;
  topo?: ReactNode;
  vazio?: string;
};

export function CrudPage<T extends Row>({ tabela, titulo, descricao, campos, colunas, novo, filtro, busca, preparar, acoes, topo, vazio }: Props<T>) {
  const { data = [], isLoading, error } = useTabela<T>(tabela);
  const salvar = useSalvar(tabela);
  const excluir = useExcluir(tabela);
  const [termo, setTermo] = useState("");
  const [editando, setEditando] = useState<Record<string, unknown> | null>(null);

  const linhas = useMemo(() => {
    const t = termo.trim().toLowerCase();
    return data.filter((r) => (!filtro || filtro(r)) && (!t || !busca || busca(r).toLowerCase().includes(t)));
  }, [data, filtro, busca, termo]);

  function abrir(r?: T) {
    const base: Record<string, unknown> = { ...(r ?? novo ?? {}) };
    for (const c of campos) base[c.nome] = valorInicial(c, base[c.nome]);
    setEditando(base);
  }

  async function gravar(e: React.FormEvent) {
    e.preventDefault();
    if (!editando) return;
    let row: Record<string, unknown> = { id: editando.id };
    for (const c of campos) row[c.nome] = converter(c, editando[c.nome]);
    if (preparar) row = preparar(row as Partial<T>) as Record<string, unknown>;
    try {
      await salvar.mutateAsync(row as Partial<Row>);
      toast.success("Salvo.");
      setEditando(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível salvar.");
    }
  }

  async function apagar(r: T) {
    if (!window.confirm("Excluir este registro? Isso não pode ser desfeito.")) return;
    try {
      await excluir.mutateAsync(r.id);
      toast.success("Excluído.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível excluir.");
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl">{titulo}</h1>
          {descricao ? <p className="mt-1 text-sm text-muted-foreground">{descricao}</p> : null}
        </div>
        <Button onClick={() => abrir()}>
          <Plus className="mr-1 h-4 w-4" /> Novo
        </Button>
      </div>

      {topo}

      {busca ? (
        <div className="relative mt-6 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar" value={termo} onChange={(e) => setTermo(e.target.value)} />
        </div>
      ) : null}

      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              {colunas.map((c) => (
                <th key={c.rotulo} className={`px-4 py-3 font-medium ${c.classe ?? ""}`}>{c.rotulo}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {linhas.map((r) => (
              <tr key={r.id} className="border-b border-border/60 last:border-0">
                {colunas.map((c) => (
                  <td key={c.rotulo} className={`px-4 py-3 align-top ${c.classe ?? ""}`}>{c.render(r)}</td>
                ))}
                <td className="whitespace-nowrap px-4 py-2 text-right">
                  {acoes?.(r)}
                  <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => abrir(r)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => apagar(r)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {isLoading ? <p className="p-6 text-sm text-muted-foreground">Carregando…</p> : null}
        {error ? <p className="p-6 text-sm text-destructive">Não consegui ler os dados. Confira se as tabelas do painel já foram criadas no banco.</p> : null}
        {!isLoading && !error && linhas.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">{vazio ?? "Nada por aqui ainda."}</p>
        ) : null}
      </div>

      <Dialog open={editando !== null} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editando?.id ? "Editar" : "Novo registro"}</DialogTitle>
          </DialogHeader>
          {editando ? (
            <form id="form-crud" onSubmit={gravar} className="grid gap-4 sm:grid-cols-2">
              {campos.map((c) => (
                <div key={c.nome} className={c.largo || c.tipo === "textarea" ? "sm:col-span-2" : ""}>
                  <CampoForm c={c} valor={editando[c.nome]} mudar={(v) => setEditando((s) => ({ ...s, [c.nome]: v }))} />
                </div>
              ))}
            </form>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditando(null)}>Cancelar</Button>
            <Button type="submit" form="form-crud" disabled={salvar.isPending}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
