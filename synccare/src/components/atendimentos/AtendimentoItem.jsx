import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Check, CircleDollarSign, ReceiptText, X } from "lucide-react";
import NotaFiscalDialog from "@/components/notas/NotaFiscalDialog";
import { brl, hora } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_STYLE = {
  Agendado: "border-sky-200/70 bg-sky-50 text-sky-700",
  Confirmado: "border-teal-200/70 bg-teal-50 text-teal-700",
  Realizado: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
  Faltou: "border-amber-200/70 bg-amber-50 text-amber-700",
  Cancelado: "border-border bg-muted text-muted-foreground",
};

export default function AtendimentoItem({ atendimento, onEdit, onChanged }) {
  const [salvando, setSalvando] = useState(false);
  const [notaAberta, setNotaAberta] = useState(false);
  const horaTexto = hora(atendimento.data_hora);
  const horaVisivel = horaTexto === "00:00" ? "—" : horaTexto;

  const atualizar = async (dados) => {
    setSalvando(true);
    try {
      await base44.entities.Atendimento.update(atendimento.id, dados);
      onChanged?.();
    } finally {
      setSalvando(false);
    }
  };

  const confirmarPagamento = () => atualizar({ pago: true, status: "Realizado" });
  const cancelarPagamento = () => atualizar({ pago: false, status: "Cancelado" });

  const concluir = async () => {
    await base44.entities.Atendimento.update(atendimento.id, { status: "Realizado" });
    onChanged?.();
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border/60 px-4 py-3.5 last:border-0">
        <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">
          {horaVisivel}
        </span>
        <button
          type="button"
          onClick={() => onEdit?.(atendimento)}
          className="min-w-0 flex-1 text-left"
        >
          <span className="block truncate text-sm font-medium">{atendimento.paciente_nome}</span>
          <span className="block text-[11px] text-muted-foreground">
            {atendimento.modalidade || "Online"} · {atendimento.duracao_min || 50} min
          </span>
        </button>

        <span
          className={cn(
            "rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide",
            STATUS_STYLE[atendimento.status] || STATUS_STYLE.Agendado
          )}
        >
          {atendimento.status}
        </span>

        <span className="text-sm tabular-nums text-foreground/80">{brl(atendimento.valor)}</span>

        <div className="flex items-center gap-1.5">
          {atendimento.status !== "Realizado" ? (
            <button
              type="button"
              onClick={concluir}
              title="Marcar como realizado"
              className="grid h-7 w-7 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:border-emerald-300 hover:text-emerald-700"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          ) : null}
          {atendimento.pago ? (
            <button
              type="button"
              onClick={cancelarPagamento}
              disabled={salvando}
              title="Cancelar o pagamento deste atendimento"
              className="inline-flex items-center gap-1 rounded-full border border-destructive/30 bg-destructive/5 px-2 py-0.5 text-[10px] font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
            >
              <X className="h-3 w-3" />
              Cancelar pagamento
            </button>
          ) : (
            <button
              type="button"
              onClick={confirmarPagamento}
              disabled={salvando}
              title="Confirmar o pagamento e somar no saldo"
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
            >
              <CircleDollarSign className="h-3 w-3" />
              Confirmar pagamento
            </button>
          )}
          <button
            type="button"
            onClick={() => setNotaAberta(true)}
            title="Registrar a nota fiscal deste atendimento"
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] transition-colors",
              atendimento.nota_emitida
                ? "border-sky-200 bg-sky-50 text-sky-700"
                : "border-border text-muted-foreground hover:border-foreground/25"
            )}
          >
            <ReceiptText className="h-3 w-3" />
            {atendimento.nota_emitida ? "NF emitida" : "Registrar NF"}
          </button>
        </div>
      </div>

      <NotaFiscalDialog
        open={notaAberta}
        onOpenChange={setNotaAberta}
        atendimento={atendimento}
        onSaved={onChanged}
      />
    </>
  );
}