import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import RevisaoLinha from "@/components/revisoes/RevisaoLinha";
import { Skeleton } from "@/components/ui/skeleton";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/revisoes")({
  component: Revisoes,
  head: () => ({ meta: [{ title: "Revisões de atendimento · Dra. Jéssica" }] }),
});

const CARDS = [
  { chave: "Enviado", titulo: "Aguardando resposta", dica: "E-mail enviado, prazo de 3 dias" },
  { chave: "Contato telefônico", titulo: "Para ligar", dica: "Sem resposta: tarefa da secretaria" },
  { chave: "Respondido", titulo: "Responderam", dica: "Retomaram contato" },
];

function Revisoes() {
  const { data, loading, reload } = useAsync(
    () => base44.entities.Revisao.list({ sort: "-created_date", limit: 200 }).then(asList),
    []
  );

  const revisoes = data || [];

  const atualizar = async (id, status) => {
    await base44.entities.Revisao.update(id, { status });
    reload();
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Cuidado contínuo"
        title="Revisões de atendimento"
        description="Quem passou 90 dias sem consulta recebe o e-mail de revisão. Sem resposta em 3 dias, entra na lista de ligações da secretaria."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {CARDS.map((card) => (
          <div key={card.chave} className="rounded-3xl border border-border/70 bg-card p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              {card.titulo}
            </p>
            <p className="mt-2 font-display text-3xl tabular-nums">
              {loading ? "—" : revisoes.filter((r) => r.status === card.chave).length}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">{card.dica}</p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
        <div className="border-b border-border/60 px-6 py-4">
          <h2 className="font-display text-lg">Histórico de revisões</h2>
          <p className="text-xs text-muted-foreground">
            Registro dos e-mails de revisão e das tarefas de contato telefônico.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : revisoes.length ? (
          revisoes.map((revisao) => (
            <RevisaoLinha
              key={revisao.id}
              revisao={revisao}
              onStatus={(status) => atualizar(revisao.id, status)}
            />
          ))
        ) : (
          <p className="px-6 py-14 text-center text-sm text-muted-foreground">
            Nenhuma revisão ainda. A verificação roda todos os dias às 9h.
          </p>
        )}
      </section>
    </div>
  );
}