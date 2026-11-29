import NotaRow from "@/components/notas/NotaRow";

export default function NotasCard({ atendimentos, onChanged }) {
  const realizados = atendimentos.filter((a) => a.status === "Realizado");
  const pendentes = realizados.filter((a) => !a.nota_emitida);
  const emitidas = realizados.filter((a) => a.nota_emitida);
  const lista = [...pendentes, ...emitidas].slice(0, 8);

  return (
    <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
      <div className="border-b border-border/60 px-5 py-4">
        <h2 className="font-display text-base">Notas fiscais</h2>
        <p className="text-[11px] text-muted-foreground">
          {pendentes.length
            ? `${pendentes.length} atendimento${pendentes.length === 1 ? "" : "s"} sem nota`
            : "Tudo emitido neste mês"}
        </p>
      </div>
      {lista.length ? (
        lista.map((atendimento) => (
          <NotaRow key={atendimento.id} atendimento={atendimento} onChanged={onChanged} />
        ))
      ) : (
        <p className="px-5 py-10 text-center text-xs text-muted-foreground">
          Nenhum atendimento realizado neste mês.
        </p>
      )}
    </section>
  );
}