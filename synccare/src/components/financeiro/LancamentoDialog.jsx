import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { asList } from "@/lib/queries";
import { cn } from "@/lib/utils";

const CATEGORIAS = [
  "Sessão",
  "Consultoria",
  "Aluguel",
  "Software",
  "Materiais",
  "Impostos",
  "Cursos",
  "Marketing",
  "Outros",
];

const hojeInput = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export default function LancamentoDialog({ open, onOpenChange, lancamento, tipoPadrao = "Saída", onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [projetos, setProjetos] = useState([]);

  useEffect(() => {
    if (!open) return;
    base44.entities.Projeto
      .list({ sort: "nome", limit: 100 })
      .then((resultado) => setProjetos(asList(resultado)));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setForm(
      lancamento
        ? {
            tipo: lancamento.tipo || "Saída",
            descricao: lancamento.descricao || "",
            valor: lancamento.valor ?? "",
            data: new Intl.DateTimeFormat("en-CA", {
              timeZone: "America/Sao_Paulo",
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            }).format(new Date(lancamento.data)),
            categoria: lancamento.categoria || "Outros",
            projeto_id: lancamento.projeto_id || "nenhum",
            observacoes: lancamento.observacoes || "",
          }
        : {
            tipo: tipoPadrao,
            descricao: "",
            valor: "",
            data: hojeInput(),
            categoria: "Outros",
            projeto_id: "nenhum",
            observacoes: "",
          }
    );
  }, [open, lancamento, tipoPadrao]);

  if (!form) return null;

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const salvar = async () => {
    if (!form.descricao.trim() || !Number(form.valor)) {
      toast.error("Informe descrição e valor.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        tipo: form.tipo,
        descricao: form.descricao.trim(),
        valor: Number(form.valor) || 0,
        data: new Date(`${form.data}T12:00:00-03:00`).toISOString(),
        categoria: form.categoria,
        projeto_id: form.projeto_id === "nenhum" ? "" : form.projeto_id,
        projeto_nome:
          form.projeto_id === "nenhum"
            ? ""
            : projetos.find((p) => p.id === form.projeto_id)?.nome || "",
        observacoes: form.observacoes,
        efetivado: true,
      };
      if (lancamento) {
        await base44.entities.Lancamento.update(lancamento.id, payload);
      } else {
        await base44.entities.Lancamento.create(payload);
      }
      toast.success(lancamento ? "Lançamento atualizado." : "Lançamento registrado.");
      onOpenChange(false);
      onSaved?.();
    } catch (error) {
      toast.error(error?.message || "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {lancamento ? "Editar lançamento" : "Novo lançamento"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {["Entrada", "Saída"].map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => set("tipo", tipo)}
                className={cn(
                  "rounded-2xl border px-3 py-2.5 text-sm transition-colors",
                  form.tipo === tipo
                    ? tipo === "Entrada"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-accent/40 bg-accent/10 text-accent-foreground"
                    : "border-border text-muted-foreground hover:border-foreground/25"
                )}
              >
                {tipo}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label>Descrição</Label>
            <Input
              value={form.descricao}
              onChange={(e) => set("descricao", e.target.value)}
              placeholder="Ex.: aluguel da sala, supervisão..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Valor (R$)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.valor}
                onChange={(e) => set("valor", e.target.value)}
                placeholder="0,00"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Data</Label>
              <Input type="date" value={form.data} onChange={(e) => set("data", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Categoria</Label>
            <Select value={form.categoria} onValueChange={(v) => set("categoria", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIAS.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Projeto</Label>
            <Select value={form.projeto_id} onValueChange={(v) => set("projeto_id", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Sem projeto" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="nenhum">Sem projeto</SelectItem>
                {projetos.map((projeto) => (
                  <SelectItem key={projeto.id} value={projeto.id}>
                    {projeto.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea
              value={form.observacoes}
              onChange={(e) => set("observacoes", e.target.value)}
              rows={2}
              placeholder="Opcional"
            />
          </div>
        </div>

        <div className="mt-2 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={salvar} disabled={saving}>
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}