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

const TIPOS = ["Anamnese", "Evolução", "Contrato", "Mensagem", "Outro"];

export default function ModeloDialog({ open, onOpenChange, modelo, onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      modelo
        ? {
            titulo: modelo.titulo || "",
            tipo: modelo.tipo || "Outro",
            conteudo: modelo.conteudo || "",
          }
        : { titulo: "", tipo: "Outro", conteudo: "" }
    );
  }, [open, modelo]);

  if (!form) return null;

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const salvar = async () => {
    if (!form.titulo.trim()) {
      toast.error("Informe um título para o modelo.");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, titulo: form.titulo.trim() };
      if (modelo) {
        await base44.entities.Modelo.update(modelo.id, payload);
      } else {
        await base44.entities.Modelo.create(payload);
      }
      toast.success(modelo ? "Modelo atualizado." : "Modelo criado.");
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
            {modelo ? "Editar modelo" : "Novo modelo"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Título</Label>
              <Input
                value={form.titulo}
                onChange={(e) => set("titulo", e.target.value)}
                placeholder="Ex.: evolução padrão"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={form.tipo} onValueChange={(v) => set("tipo", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Conteúdo</Label>
            <Textarea
              value={form.conteudo}
              onChange={(e) => set("conteudo", e.target.value)}
              rows={12}
              placeholder="Escreva o texto do modelo"
              className="font-body text-sm leading-relaxed"
            />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Use variáveis como {"{{paciente}}"}, {"{{data}}"}, {"{{tipo}}"} e {"{{valor}}"} para
              preencher com os dados do paciente e da consulta.
            </p>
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