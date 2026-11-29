import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import CampoSelect from "@/components/marketing/CampoSelect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CANAIS, ORIGENS, STATUS, TIPOS } from "@/lib/marketing";

const VAZIO = {
  titulo: "", tipo: "Post", canal: "Instagram", status: "Rascunho", origem: "Manual",
  conteudo: "", legenda: "", hashtags: "", data_publicacao: "", link_referencia: "",
};

export default function ConteudoDialog({ open, onOpenChange, item, onSaved }) {
  const [form, setForm] = useState(VAZIO);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setForm(item ? { ...VAZIO, ...Object.fromEntries(Object.keys(VAZIO).map((k) => [k, item[k] ?? VAZIO[k]])) } : VAZIO);
  }, [open, item]);

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));
  const campo = (key) => ({ value: form[key], onChange: (e) => set(key)(e.target.value) });

  const salvar = async () => {
    if (!form.titulo.trim()) return toast.error("Informe um título para o material.");
    setSaving(true);
    try {
      const payload = { ...form, titulo: form.titulo.trim(), data_publicacao: form.data_publicacao || null };
      if (item) await base44.entities.ConteudoMarketing.update(item.id, payload);
      else await base44.entities.ConteudoMarketing.create(payload);
      toast.success(item ? "Material atualizado." : "Material criado.");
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{item ? "Editar material" : "Novo material"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Título</Label>
            <Input {...campo("titulo")} placeholder="Ex.: carrossel sobre ansiedade" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <CampoSelect label="Formato" value={form.tipo} opcoes={TIPOS} onChange={set("tipo")} />
            <CampoSelect label="Canal" value={form.canal} opcoes={CANAIS} onChange={set("canal")} />
            <CampoSelect label="Status" value={form.status} opcoes={STATUS} onChange={set("status")} />
            <CampoSelect label="Criado por" value={form.origem} opcoes={ORIGENS} onChange={set("origem")} />
          </div>
          <div className="space-y-1.5">
            <Label>Conteúdo / roteiro</Label>
            <Textarea rows={7} {...campo("conteudo")} placeholder="Texto do post, slides ou roteiro" />
          </div>
          <div className="space-y-1.5">
            <Label>Legenda</Label>
            <Textarea rows={4} {...campo("legenda")} />
          </div>
          <div className="space-y-1.5">
            <Label>Hashtags</Label>
            <Input {...campo("hashtags")} placeholder="#psicologia #saudemental" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Data de publicação</Label>
              <Input type="date" {...campo("data_publicacao")} />
            </div>
            <div className="space-y-1.5">
              <Label>Link de origem</Label>
              <Input {...campo("link_referencia")} placeholder="Notion, Drive, Canva…" />
            </div>
          </div>
        </div>
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={salvar} disabled={saving}>{saving ? "Salvando..." : "Salvar"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}