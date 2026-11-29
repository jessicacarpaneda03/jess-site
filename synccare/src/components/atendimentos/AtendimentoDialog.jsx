import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { hora } from "@/lib/format";
import { dayKey } from "@/lib/metrics";

const STATUS = ["Agendado", "Confirmado", "Realizado", "Faltou", "Cancelado"];
const PAGAMENTOS = ["Pix", "Cartão", "Dinheiro", "Transferência", "Convênio", "Outro"];

const emptyForm = (date) => ({
  paciente_id: "",
  paciente_nome: "",
  data: dayKey(date || new Date()),
  hora: "09:00",
  duracao_min: 50,
  modalidade: "Online",
  status: "Agendado",
  valor: "",
  pago: false,
  forma_pagamento: "Pix",
  nota_emitida: false,
  nota_numero: "",
  observacoes: "",
  google_event_id: "",
});

const fromAtendimento = (a) => ({
  paciente_id: a.paciente_id || "",
  paciente_nome: a.paciente_nome || "",
  data: dayKey(a.data_hora),
  hora: hora(a.data_hora),
  duracao_min: a.duracao_min || 50,
  modalidade: a.modalidade || "Online",
  status: a.status || "Agendado",
  valor: a.valor ?? "",
  pago: Boolean(a.pago),
  forma_pagamento: a.forma_pagamento || "Pix",
  nota_emitida: Boolean(a.nota_emitida),
  nota_numero: a.nota_numero || "",
  observacoes: a.observacoes || "",
  google_event_id: a.google_event_id || "",
});

export default function AtendimentoDialog({ open, onOpenChange, pacientes = [], atendimento, defaultDate, prefill, onSaved }) {
  const [form, setForm] = useState(emptyForm(defaultDate));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      atendimento
        ? fromAtendimento(atendimento)
        : { ...emptyForm(defaultDate), ...(prefill || {}) }
    );
  }, [open, atendimento, defaultDate, prefill]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const pacienteSelecionado =
    form.paciente_id ||
    pacientes.find(
      (p) => p.nome?.trim().toLowerCase() === form.paciente_nome?.trim().toLowerCase()
    )?.id ||
    "";

  const escolherPaciente = (id) => {
    const paciente = pacientes.find((p) => p.id === id);
    setForm((prev) => ({
      ...prev,
      paciente_id: id,
      paciente_nome: paciente?.nome || prev.paciente_nome,
      valor: prev.valor === "" && paciente?.valor_sessao ? paciente.valor_sessao : prev.valor,
    }));
  };

  const salvar = async () => {
    if (!form.paciente_nome.trim()) {
      toast.error("Informe o paciente do atendimento.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        paciente_id: pacienteSelecionado,
        paciente_nome: form.paciente_nome.trim(),
        data_hora: new Date(`${form.data}T${form.hora}:00-03:00`).toISOString(),
        duracao_min: Number(form.duracao_min) || 50,
        modalidade: form.modalidade,
        status: form.status,
        valor: Number(form.valor) || 0,
        pago: form.pago,
        forma_pagamento: form.forma_pagamento,
        nota_emitida: form.nota_emitida,
        nota_numero: form.nota_numero,
        observacoes: form.observacoes,
        google_event_id: form.google_event_id || "",
      };
      if (atendimento) {
        await base44.entities.Atendimento.update(atendimento.id, payload);
      } else {
        await base44.entities.Atendimento.create({
          ...payload,
          origem: form.google_event_id ? "Google Agenda" : "Manual",
        });
      }
      toast.success(atendimento ? "Atendimento atualizado." : "Atendimento criado.");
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {atendimento ? "Editar atendimento" : "Novo atendimento"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Paciente</Label>
            {pacientes.length ? (
              <Select value={pacienteSelecionado} onValueChange={escolherPaciente}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o paciente" />
                </SelectTrigger>
                <SelectContent>
                  {pacientes.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={form.paciente_nome}
                onChange={(e) => set("paciente_nome", e.target.value)}
                placeholder="Nome do paciente"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Data</Label>
              <Input type="date" value={form.data} onChange={(e) => set("data", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Horário</Label>
              <Input type="time" value={form.hora} onChange={(e) => set("hora", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Duração (min)</Label>
              <Input
                type="number"
                value={form.duracao_min}
                onChange={(e) => set("duracao_min", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Modalidade</Label>
              <Select value={form.modalidade} onValueChange={(v) => set("modalidade", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Online">Online</SelectItem>
                  <SelectItem value="Presencial">Presencial</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
              <Label>Valor (R$)</Label>
              <Input
                type="number"
                step="0.01"
                value={form.valor}
                onChange={(e) => set("valor", e.target.value)}
                placeholder="0,00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Forma de pagamento</Label>
              <Select value={form.forma_pagamento} onValueChange={(v) => set("forma_pagamento", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGAMENTOS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Número da nota</Label>
              <Input
                value={form.nota_numero}
                onChange={(e) => set("nota_numero", e.target.value)}
                placeholder="Opcional"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-secondary/60 px-4 py-3">
            <div>
              <p className="text-sm">Pagamento recebido</p>
              <p className="text-[11px] text-muted-foreground">Entra no total recebido do mês</p>
            </div>
            <Switch checked={form.pago} onCheckedChange={(v) => set("pago", v)} />
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-secondary/60 px-4 py-3">
            <div>
              <p className="text-sm">Nota fiscal emitida</p>
              <p className="text-[11px] text-muted-foreground">Ajuda a controlar o que ainda falta emitir</p>
            </div>
            <Switch checked={form.nota_emitida} onCheckedChange={(v) => set("nota_emitida", v)} />
          </div>

          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea
              value={form.observacoes}
              onChange={(e) => set("observacoes", e.target.value)}
              placeholder="Anotações do atendimento"
              rows={3}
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