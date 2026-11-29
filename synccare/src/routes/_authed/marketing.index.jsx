import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BarChart3, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import ConteudoCard from "@/components/marketing/ConteudoCard";
import ConteudoDialog from "@/components/marketing/ConteudoDialog";
import FiltroStatus, { consultaFiltro } from "@/components/marketing/FiltroStatus";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/marketing/")({
  component: Marketing,
  head: () => ({ meta: [{ title: "Marketing & Instagram · Dra. Jéssica" }] }),
});

function Marketing() {
  const [filtro, setFiltro] = useState("Todos");
  const { data, loading, reload } = useAsync(async () => {
    const E = base44.entities.ConteudoMarketing;
    const [lista, agregado] = await Promise.all([
      E.filter(consultaFiltro(filtro), { sort: "-created_date", limit: 200 }),
      E.aggregate({ groupBy: "status" }),
    ]);
    const rows = agregado.rows || [];
    const contagem = Object.fromEntries(rows.map((r) => [r.status, r.count]));
    const total = rows.reduce((soma, r) => soma + r.count, 0);
    contagem.Todos = total;
    contagem.Pendentes = total - (contagem.Publicado || 0);
    return { itens: asList(lista), contagem };
  }, [filtro]);
  const [dialog, setDialog] = useState({ open: false, item: null });
  const itens = data?.itens || [];
  const novo = () => setDialog({ open: true, item: null });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Conteúdo criativo"
        title="Marketing & Instagram"
        description="Todo material de publicação e marketing criado pelo Claude e pelas suas outras ferramentas fica guardado aqui."
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to="/marketing/painel">
              <BarChart3 className="mr-2 h-4 w-4" strokeWidth={1.7} />
              Painel de marketing
            </Link>
          </Button>
          <Button onClick={novo}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Novo material
          </Button>
        </div>
      </PageHeader>
      <FiltroStatus valor={filtro} onChange={setFiltro} contagem={data?.contagem} />
      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-52 rounded-3xl" />
          <Skeleton className="h-52 rounded-3xl" />
        </div>
      ) : itens.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {itens.map((item) => (
            <ConteudoCard key={item.id} item={item} onEdit={(i) => setDialog({ open: true, item: i })} onChanged={reload} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
          <p className="font-display text-lg">{filtro === "Todos" ? "Nenhum material ainda" : `Nenhum material em "${filtro}"`}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Quando o Claude criar posts, legendas ou campanhas, eles aparecem aqui.
          </p>
          <Button className="mt-4" onClick={novo}>Criar primeiro material</Button>
        </div>
      )}
      <ConteudoDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        item={dialog.item}
        onSaved={reload}
      />
    </div>
  );
}