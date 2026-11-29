import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Pencil, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import ProjetoDialog from "@/components/projetos/ProjetoDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { brl, dataCurta } from "@/lib/format";
import { resumirProjetos } from "@/lib/projetos";
import { asList, useAsync } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/projetos")({
  component: Projetos,
  head: () => ({ meta: [{ title: "Projetos · Dra. Jéssica" }] }),
});

const STATUS_STYLE = {
  Planejamento: "border-border bg-muted text-muted-foreground",
  "Em andamento": "border-sky-200/70 bg-sky-50 text-sky-700",
  Pausado: "border-amber-200/70 bg-amber-50 text-amber-700",
  Concluído: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
};

function Projetos() {
  const { data, loading, reload } = useAsync(async () => {
    const [projetos, lancamentos, planos] = await Promise.all([
      base44.entities.Projeto.list({ sort: "-created_date", limit: 200 }),
      base44.entities.Lancamento.list({ limit: 2000 }),
      base44.entities.Plano.list({ limit: 200 }),
    ]);
    return resumirProjetos(asList(projetos), asList(lancamentos), asList(planos));
  }, []);
  const [dialog, setDialog] = useState({ open: false, projeto: null });

  const projetos = data || [];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Fora do consultório"
        title="Projetos"
        description="Grupos, cursos, supervisões e ideias que você está tocando."
      >
        <Button onClick={() => setDialog({ open: true, projeto: null })}>
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.7} />
          Novo projeto
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
        </div>
      ) : projetos.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {projetos.map((projeto) => (
            <article key={projeto.id} className="rounded-3xl border border-border/70 bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide",
                    STATUS_STYLE[projeto.status] || STATUS_STYLE.Planejamento
                  )}
                >
                  {projeto.status}
                </span>
                <button
                  type="button"
                  onClick={() => setDialog({ open: true, projeto })}
                  className="grid h-7 w-7 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Editar projeto"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-3 font-display text-lg leading-snug">{projeto.nome}</p>
              {projeto.descricao ? (
                <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{projeto.descricao}</p>
              ) : null}

              {projeto.prazo ? (
                <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.7} />
                  Prazo em {dataCurta(projeto.prazo)}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                <span className="tabular-nums text-foreground">{brl(projeto.total)}</span>
                <span>lançados</span>
                <span aria-hidden>·</span>
                <span>
                  {projeto.conclusao === null
                    ? "sem plano associado"
                    : `${projeto.conclusao}% do plano`}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
          <p className="font-display text-lg">Nenhum projeto ainda</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Use este espaço para acompanhar grupos, cursos e supervisões.
          </p>
          <Button className="mt-4" onClick={() => setDialog({ open: true, projeto: null })}>
            Criar primeiro projeto
          </Button>
        </div>
      )}

      <ProjetoDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        projeto={dialog.projeto}
        onSaved={reload}
      />
    </div>
  );
}