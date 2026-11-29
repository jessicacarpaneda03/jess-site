import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Pencil, Plus, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import ModeloDialog from "@/components/modelos/ModeloDialog";
import PreencherModelo from "@/components/modelos/PreencherModelo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/modelos")({
  component: Modelos,
  head: () => ({ meta: [{ title: "Meus Modelos · Dra. Jéssica" }] }),
});

function Modelos() {
  const { data, loading, reload } = useAsync(
    async () => asList(await base44.entities.Modelo.list({ sort: "-created_date", limit: 200 })),
    []
  );
  const [dialog, setDialog] = useState({ open: false, modelo: null });
  const [preencher, setPreencher] = useState(null);

  const modelos = data || [];

  const copiar = async (modelo) => {
    try {
      await navigator.clipboard.writeText(modelo.conteudo || "");
      toast.success("Modelo copiado.");
    } catch {
      toast.error("Não foi possível copiar.");
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Textos prontos"
        title="Meus Modelos"
        description="Anamneses, evoluções, contratos e mensagens que você reutiliza."
      >
        <Button onClick={() => setDialog({ open: true, modelo: null })}>
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.7} />
          Novo modelo
        </Button>
      </PageHeader>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-44 rounded-3xl" />
        </div>
      ) : modelos.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {modelos.map((modelo) => (
            <article key={modelo.id} className="flex flex-col rounded-3xl border border-border/70 bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                  {modelo.tipo}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => copiar(modelo)}
                    className="grid h-7 w-7 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="Copiar modelo"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDialog({ open: true, modelo })}
                    className="grid h-7 w-7 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="Editar modelo"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 font-display text-base leading-snug">{modelo.titulo}</p>
              <p className="mt-2 line-clamp-4 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                {modelo.conteudo || "Sem conteúdo ainda."}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full"
                onClick={() => setPreencher(modelo)}
              >
                <Wand2 className="mr-2 h-3.5 w-3.5" strokeWidth={1.7} />
                Preencher com dados
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
          <p className="font-display text-lg">Nenhum modelo salvo</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Guarde aqui os textos que você repete em toda consulta ou em cada contrato.
          </p>
          <Button className="mt-4" onClick={() => setDialog({ open: true, modelo: null })}>
            Criar primeiro modelo
          </Button>
        </div>
      )}

      <ModeloDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        modelo={dialog.modelo}
        onSaved={reload}
      />

      <PreencherModelo
        open={!!preencher}
        onOpenChange={(aberta) => !aberta && setPreencher(null)}
        modelo={preencher}
      />
    </div>
  );
}