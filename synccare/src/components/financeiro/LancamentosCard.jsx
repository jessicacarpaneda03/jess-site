import { Plus } from "lucide-react";
import LancamentoRow from "@/components/financeiro/LancamentoRow";
import { Button } from "@/components/ui/button";

export default function LancamentosCard({ lancamentos, onAdd, onChanged }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div>
          <h2 className="font-display text-base">Lançamentos do mês</h2>
          <p className="text-[11px] text-muted-foreground">Entradas avulsas e despesas</p>
        </div>
        <Button size="sm" variant="outline" onClick={onAdd}>
          <Plus className="mr-1 h-3.5 w-3.5" />
          Lançamento
        </Button>
      </div>
      {lancamentos.length ? (
        lancamentos.map((lancamento) => (
          <LancamentoRow key={lancamento.id} lancamento={lancamento} onChanged={onChanged} />
        ))
      ) : (
        <p className="px-5 py-10 text-center text-xs text-muted-foreground">
          Nenhum lançamento neste mês.
        </p>
      )}
    </section>
  );
}