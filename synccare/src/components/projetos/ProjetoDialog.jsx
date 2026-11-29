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

const STATUS = ["Planejamento", "Em andamento", "Pausado", "Concluído"];

export default function ProjetoDialog({ open, onOpenChange, projeto, onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [planos, setPlanos] = useState([]);

  useEffect(() => {
    if (!open) return;
    base44.entities.Plano
      .list({ sort: "nome", limit: 100 })
      .then((resultado) => setPlanos(asList(resultado)));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setForm(
      projeto
        ? {
            nome: projeto.nome || "",
            descricao: projeto.descricao || "",
            status: projeto.status || "Planejamento",
            prazo: projeto.prazo ? String(projeto.prazo).slice(0, 10) : "",
            plano_id: projeto.plano_id || "nenhum",
            observacoes: projeto.observacoes || "",
          }
        : {
            nome: "",
            descricao: "",
            status: "Planejamento",
            prazo: "",
            plano_id: "nenhum",
            observacoes: "",
          }
    );
  }, [open, projeto]);

  if (!form) return null;

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const salvar = async () => {
    if (!form.nome.trim()) {
      toast.error("Informe o nome do projeto.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        nome: form.nome.trim(),
        plano_id: form.plano_id === "nenhum" ? "" : form.plano_id,
        plano_nome:
          form.plano_id === "nenhum"
            ? ""
            : planos.find((plano) => plano.id === form.plano_id)?.nome || "",
        prazo: form.prazo ? new Date(`${form.prazo}T12:00:00-03:00`).toISOString() : "",
      };
      if (projeto) {
        await base44.entities.Projeto.update(projeto.id, payload);
      } else {
        await base44.entities.Projeto.create(payload);
      }
      toast.success(projeto ? "Projeto atualizado." : "Projeto criado.");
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {projeto ? "Editar projeto" : "Novo projeto"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nome</Label>
            <Input
              value={form.nome}
              onChange={(e) => set("nome", e.target.value)}
              placeholder="Ex.: grupo de apoio, curso, supervisão"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Prazo</Label>
              <Input type="date" value={form.prazo} onChange={(e) => set("prazo", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Plano associado</Label>
            <Select value={form.plano_id} onValueChange={(v) => set("plano_id", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Sem plano" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="nenhum">Sem plano</SelectItem>
                {planos.map((plano) => (
                  <SelectItem key={plano.id} value={plano.id}>
                    {plano.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Descrição</Label>
            <Textarea
              value={form.descricao}
              onChange={(e) => set("descricao", e.target.value)}
              rows={4}
              placeholder="Objetivo e próximos passos"
            />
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