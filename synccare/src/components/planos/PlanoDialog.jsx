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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const FREQUENCIAS = ["Semanal", "Quinzenal", "Mensal", "Avulsa"];

export default function PlanoDialog({ open, onOpenChange, plano, onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      plano
        ? {
            nome: plano.nome || "",
            descricao: plano.descricao || "",
            valor_mensal: plano.valor_mensal ?? "",
            sessoes_mes: plano.sessoes_mes ?? 4,
            frequencia: plano.frequencia || "Semanal",
            ativo: plano.ativo !== false,
            observacoes: plano.observacoes || "",
          }
        : {
            nome: "",
            descricao: "",
            valor_mensal: "",
            sessoes_mes: 4,
            frequencia: "Semanal",
            ativo: true,
            observacoes: "",
          }
    );
  }, [open, plano]);

  if (!form) return null;

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const salvar = async () => {
    if (!form.nome.trim()) {
      toast.error("Informe o nome do plano.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        nome: form.nome.trim(),
        valor_mensal: Number(form.valor_mensal) || 0,
        sessoes_mes: Number(form.sessoes_mes) || 0,
      };
      if (plano) {
        await base44.entities.Plano.update(plano.id, payload);
      } else {
        await base44.entities.Plano.create(payload);
      }
      toast.success(plano ? "Plano atualizado." : "Plano criado.");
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
            {plano ? "Editar plano" : "Novo plano"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nome do plano</Label>
            <Input
              value={form.nome}
              onChange={(e) => set("nome", e.target.value)}
              placeholder="Ex.: Acompanhamento semanal"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Valor mensal (R$)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.valor_mensal}
                onChange={(e) => set("valor_mensal", e.target.value)}
                placeholder="0,00"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Consultas por mês</Label>
              <Input
                type="number"
                value={form.sessoes_mes}
                onChange={(e) => set("sessoes_mes", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Frequência</Label>
            <Select value={form.frequencia} onValueChange={(v) => set("frequencia", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCIAS.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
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
              rows={3}
              placeholder="O que está incluído neste plano"
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-secondary/60 px-4 py-3">
            <p className="text-sm">Plano ativo</p>
            <Switch checked={form.ativo} onCheckedChange={(v) => set("ativo", v)} />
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