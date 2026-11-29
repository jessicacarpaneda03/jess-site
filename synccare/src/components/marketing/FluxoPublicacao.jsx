import FluxoColuna from "@/components/marketing/FluxoColuna";
import { STATUS } from "@/lib/marketing";

const PENDENTES = STATUS.filter((s) => s !== "Publicado");

export default function FluxoPublicacao({ itens, contagem, onChanged }) {
  const coluna = (status) => (
    <FluxoColuna
      key={status}
      status={status}
      itens={itens.filter((i) => (i.status || "Rascunho") === status).slice(0, 8)}
      total={contagem(status)}
      onChanged={onChanged}
    />
  );
  const totalPendentes = PENDENTES.reduce((soma, s) => soma + contagem(s), 0);

  return (
    <section className="space-y-4">
      <h2 className="font-display text-xl">Fluxo de publicação</h2>
      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="flex-[4] rounded-3xl border border-border/70 bg-card p-4">
          <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Pendentes · {totalPendentes}</p>
          <div className="flex gap-3 overflow-x-auto pb-1">{PENDENTES.map(coluna)}</div>
        </div>
        <div className="flex-1 rounded-3xl border border-border/70 bg-card p-4">
          <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Publicados · {contagem("Publicado")}</p>
          <div className="flex">{coluna("Publicado")}</div>
        </div>
      </div>
    </section>
  );
}