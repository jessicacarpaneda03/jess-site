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

const emptyForm = {
  nome: "",
  telefone: "",
  email: "",
  valor_sessao: "",
  frequencia: "Semanal",
  plano_id: "",
  plano_nome: "",
  horario_habitual: "",
  ativo: true,
  observacoes: "",
};

export default function PacienteDialog({ open, onOpenChange, paciente, planos = [], onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      paciente
        ? {
            nome: paciente.nome || "",
            telefone: paciente.telefone || "",
            email: paciente.email || "",
            valor_sessao: paciente.valor_sessao ?? "",
            frequencia: paciente.frequencia || "Semanal",
            plano_id: paciente.plano_id || "",
            plano_nome: paciente.plano_nome || "",
            horario_habitual: paciente.horario_habitual || "",
            ativo: paciente.ativo !== false,
            observacoes: paciente.observacoes || "",
          }
        : emptyForm
    );
  }, [open, paciente]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const salvar = async () => {
    if (!form.nome.trim()) {
      toast.error("Informe o nome do paciente.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        nome: form.nome.trim(),
        valor_sessao: Number(form.valor_sessao) || 0,
      };
      if (paciente) {
        await base44.entities.Paciente.update(paciente.id, payload);
      } else {
        await base44.entities.Paciente.create(payload);
      }
      toast.success(paciente ? "Paciente atualizado." : "Paciente adicionado.");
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
            {paciente ? "Editar paciente" : "Novo paciente"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nome</Label>
            <Input value={form.nome} onChange={(e) => set("nome", e.target.value)} placeholder="Nome completo" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Telefone</Label>
              <Input value={form.telefone} onChange={(e) => set("telefone", e.target.value)} placeholder="(11) 90000-0000" />
            </div>
            <div className="space-y-1.5">
              <Label>E-mail</Label>
              <Input value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="opcional" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Valor da consulta</Label>
              <Input
                type="number"
                step="0.01"
                value={form.valor_sessao}
                onChange={(e) => set("valor_sessao", e.target.value)}
                placeholder="0,00"
              />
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
          </div>

          <div className="space-y-1.5">
            <Label>Plano de acompanhamento</Label>
            <Select
              value={form.plano_id || "none"}
              onValueChange={(v) => {
                const plano = planos.find((p) => p.id === v);
                setForm((prev) => ({
                  ...prev,
                  plano_id: plano?.id || "",
                  plano_nome: plano?.nome || "",
                }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sem plano" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem plano</SelectItem>
                {planos
                  .filter((p) => p.ativo !== false)
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nome}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Horário habitual</Label>
            <Input
              value={form.horario_habitual}
              onChange={(e) => set("horario_habitual", e.target.value)}
              placeholder="Ex.: terças às 18h"
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-secondary/60 px-4 py-3">
            <div>
              <p className="text-sm">Em acompanhamento</p>
              <p className="text-[11px] text-muted-foreground">Pacientes inativos continuam no histórico</p>
            </div>
            <Switch checked={form.ativo} onCheckedChange={(v) => set("ativo", v)} />
          </div>

          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea
              value={form.observacoes}
              onChange={(e) => set("observacoes", e.target.value)}
              rows={3}
              placeholder="Anotações gerais"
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