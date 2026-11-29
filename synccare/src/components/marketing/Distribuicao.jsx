export default function Distribuicao({ titulo, rows, campo }) {
  const total = rows.reduce((s, r) => s + (r.count || 0), 0);
  const ordenadas = [...rows].sort((a, b) => b.count - a.count);

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{titulo}</p>
      <div className="mt-4 space-y-3">
        {ordenadas.length ? (
          ordenadas.map((r) => (
            <div key={r[campo] || "—"}>
              <div className="flex justify-between text-xs">
                <span>{r[campo] || "Sem informação"}</span>
                <span className="tabular-nums text-muted-foreground">{r.count}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-secondary">
                <div className="h-1.5 rounded-full bg-accent" style={{ width: `${total ? (r.count / total) * 100 : 0}%` }} />
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-muted-foreground">Sem materiais ainda.</p>
        )}
      </div>
    </div>
  );
}