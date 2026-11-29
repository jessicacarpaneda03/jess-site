import { useState } from "react";
import { Check, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import NotaFiscalDialog from "@/components/notas/NotaFiscalDialog";
import { brl, dataCurta } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function NotaRow({ atendimento, onChanged }) {
  const [aberta, setAberta] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-border/60 px-4 py-3 last:border-0">
        <span className="w-16 shrink-0 text-xs text-muted-foreground">
          {dataCurta(atendimento.data_hora)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm">{atendimento.paciente_nome}</p>
          <p className="text-[11px] text-muted-foreground">
            {atendimento.nota_emitida
              ? atendimento.nota_numero
                ? `Nota ${atendimento.nota_numero}`
                : "Nota emitida"
              : atendimento.forma_pagamento || "Pagamento não informado"}
          </p>
        </div>
        <span className="text-sm tabular-nums text-foreground/80">{brl(atendimento.valor)}</span>
        <Button
          type="button"
          size="sm"
          variant={atendimento.nota_emitida ? "outline" : "default"}
          onClick={() => setAberta(true)}
          className={cn("h-8 gap-1.5 text-xs", atendimento.nota_emitida && "text-emerald-700")}
        >
          {atendimento.nota_emitida ? (
            <>
              <Check className="h-3.5 w-3.5" /> Emitida
            </>
          ) : (
            <>
              <ReceiptText className="h-3.5 w-3.5" /> Registrar nota
            </>
          )}
        </Button>
      </div>
      <NotaFiscalDialog
        open={aberta}
        onOpenChange={setAberta}
        atendimento={atendimento}
        onSaved={onChanged}
      />
    </>
  );
}