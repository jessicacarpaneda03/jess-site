import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import PlanoDialog from "@/components/planos/PlanoDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { brl } from "@/lib/format";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/planos")({
  component: Planos,
  head: () => ({ meta: [{ title: "Planos de Acompanhamento · Dra. Jéssica" }] }),
});

function Planos() {
  const { data, loading, reload } = useAsync(async () => {
    const [planos, pacientes] = await Promise.all([
      base44.entities.Plano.list({ sort: "-created_date", limit: 100 }),
      base44.entities.Paciente.list({ sort: "nome", limit: 300 }),
    ]);
    return { planos: asList(planos), pacientes: asList(pacientes) };
  }, []);

  const [dialog, setDialog] = useState({ open: false, plano: null });

  const planos = data?.planos || [];
  const pacientes = data?.pacientes || [];
  const contarPacientes = (planoId) => pacientes.filter((p) => p.plano_id === planoId).length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Acompanhamento"
        title="Planos de Acompanhamento"
        description="Os formatos de atendimento que você oferece e quem está em cada um."
      >
        <Button onClick={() => setDialog({ open: true, plano: null })}>
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.7} />
          Novo plano
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-48 rounded-3xl" />
        </div>
      ) : planos.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {planos.map((plano) => (
            <article key={plano.id} className="rounded-3xl border border-border/70 bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-lg leading-snug">{plano.nome}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {plano.frequencia} · {plano.sessoes_mes} consultas/mês
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDialog({ open: true, plano })}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Editar plano"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-5 font-display text-2xl">
                {brl(plano.valor_mensal)}
                <span className="font-body text-xs text-muted-foreground"> /mês</span>
              </p>

              {plano.descricao ? (
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{plano.descricao}</p>
              ) : null}

              <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                <span>
                  {contarPacientes(plano.id)} paciente
                  {contarPacientes(plano.id) === 1 ? "" : "s"}
                </span>
                {plano.ativo === false ? <span>Inativo</span> : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
          <p className="font-display text-lg">Nenhum plano criado ainda</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Crie planos como acompanhamento semanal, quinzenal ou pacote mensal.
          </p>
          <Button className="mt-4" onClick={() => setDialog({ open: true, plano: null })}>
            Criar primeiro plano
          </Button>
        </div>
      )}

      <PlanoDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        plano={dialog.plano}
        onSaved={reload}
      />
    </div>
  );
}