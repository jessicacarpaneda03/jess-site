import StatusRapido from "@/components/marketing/StatusRapido";

export default function FluxoColuna({ status, itens, total, onChanged }) {
  return (
    <div className="flex min-w-[220px] flex-1 flex-col rounded-3xl border border-border/70 bg-secondary/40 p-3">
      <div className="flex items-center justify-between px-1 pb-3">
        <p className="text-xs font-medium uppercase tracking-wide">{status}</p>
        <span className="rounded-full bg-card px-2 py-0.5 text-[11px] text-muted-foreground">{total}</span>
      </div>
      <div className="space-y-2">
        {itens.length ? (
          itens.map((item) => (
            <div key={item.id} className="rounded-2xl border border-border/60 bg-card p-3">
              <p className="line-clamp-2 text-sm leading-snug">{item.titulo}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">
                  {[item.canal, item.tipo].filter(Boolean).join(" · ")}
                </span>
                <StatusRapido item={item} onChanged={onChanged} />
              </div>
              {item.data_publicacao && (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {item.data_publicacao.split("-").reverse().join("/")}
                </p>
              )}
            </div>
          ))
        ) : (
          <p className="px-1 py-4 text-center text-xs text-muted-foreground">Nada aqui.</p>
        )}
        {total > itens.length && (
          <p className="px-1 text-center text-[11px] text-muted-foreground">+ {total - itens.length} na lista de materiais</p>
        )}
      </div>
    </div>
  );
}