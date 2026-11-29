import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { brl, dataCurta } from "@/lib/format";

const hojeISO = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
};

export default function NotaFiscalDialog({ open, onOpenChange, atendimento, onSaved }) {
  const [numero, setNumero] = useState("");
  const [data, setData] = useState(hojeISO());
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!open || !atendimento) return;
    setNumero(atendimento.nota_numero || "");
    setData(String(atendimento.data_nota || hojeISO()).slice(0, 10));
  }, [open, atendimento]);

  if (!atendimento) return null;

  const registrar = async () => {
    setSalvando(true);
    try {
      await base44.entities.Atendimento.update(atendimento.id, {
        nota_emitida: true,
        nota_numero: numero.trim(),
        data_nota: data || hojeISO(),
      });
      onSaved?.();
      onOpenChange?.(false);
    } finally {
      setSalvando(false);
    }
  };

  const desfazer = async () => {
    setSalvando(true);
    try {
      await base44.entities.Atendimento.update(atendimento.id, {
        nota_emitida: false,
        data_nota: "",
      });
      onSaved?.();
      onOpenChange?.(false);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Registrar nota fiscal</DialogTitle>
          <DialogDescription>
            {atendimento.paciente_nome} · {dataCurta(atendimento.data_hora)} ·{" "}
            {brl(atendimento.valor)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="nota-numero">Número da nota</Label>
            <Input
              id="nota-numero"
              value={numero}
              onChange={(event) => setNumero(event.target.value)}
              placeholder="Ex.: 2026/000123"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nota-data">Data de emissão</Label>
            <Input
              id="nota-data"
              type="date"
              value={data}
              onChange={(event) => setData(event.target.value)}
            />
          </div>
          <p className="rounded-xl bg-secondary/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
            Pagamentos PJ: emita a nota no site da Alume e registre aqui o número para acompanhar
            na lista de pendências e nos relatórios.
          </p>
        </div>

        <DialogFooter className="gap-2">
          {atendimento.nota_emitida ? (
            <Button
              type="button"
              variant="outline"
              onClick={desfazer}
              disabled={salvando}
              className="text-destructive"
            >
              Desfazer emissão
            </Button>
          ) : null}
          <Button type="button" onClick={registrar} disabled={salvando}>
            {atendimento.nota_emitida ? "Salvar" : "Registrar emissão"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}