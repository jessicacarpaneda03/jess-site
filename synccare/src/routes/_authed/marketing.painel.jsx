import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Clock, Lightbulb, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import KpiCard from "@/components/dashboard/KpiCard";
import ConteudoCard from "@/components/marketing/ConteudoCard";
import Distribuicao from "@/components/marketing/Distribuicao";
import FluxoPublicacao from "@/components/marketing/FluxoPublicacao";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/marketing/painel")({
  component: PainelMarketing,
  head: () => ({ meta: [{ title: "Painel de marketing · Dra. Jéssica" }] }),
});

const contar = (rows, campo, valor) => rows.find((r) => r[campo] === valor)?.count || 0;

function PainelMarketing() {
  const { data, loading, reload } = useAsync(async () => {
    const E = base44.entities.ConteudoMarketing;
    const [status, canal, origem, prontos, pendentes, publicados] = await Promise.all([
      E.aggregate({ groupBy: "status" }),
      E.aggregate({ groupBy: "canal" }),
      E.aggregate({ groupBy: "origem" }),
      E.filter({ status: { $in: ["Aprovado", "Agendado"] } }, { sort: "data_publicacao", limit: 50 }),
      E.filter({ status: { $ne: "Publicado" } }, { sort: "-updated_date", limit: 100 }),
      E.filter({ status: "Publicado" }, { sort: "-data_publicacao", limit: 8 }),
    ]);
    return {
      status: status.rows || [],
      canal: canal.rows || [],
      origem: origem.rows || [],
      prontos: asList(prontos),
      fluxo: [...asList(pendentes), ...asList(publicados)],
    };
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Marketing & Instagram" title="Painel de marketing" description="Visão geral do acervo e materiais prontos para publicar.">
        <Button variant="outline" asChild>
          <Link to="/marketing">
            <ArrowLeft className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Voltar aos materiais
          </Link>
        </Button>
      </PageHeader>
      {loading && !data ? (
        <Skeleton className="h-64 rounded-3xl" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Ideias e rascunhos" value={contar(data.status, "status", "Ideia") + contar(data.status, "status", "Rascunho")} icon={Lightbulb} />
            <KpiCard label="Aprovados" value={contar(data.status, "status", "Aprovado")} icon={Sparkles} />
            <KpiCard label="Agendados" value={contar(data.status, "status", "Agendado")} icon={Clock} tone="accent" />
            <KpiCard label="Publicados" value={contar(data.status, "status", "Publicado")} icon={CheckCircle2} tone="dark" />
          </div>
          <FluxoPublicacao
            itens={data.fluxo}
            contagem={(s) => contar(data.status, "status", s)}
            onChanged={reload}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Distribuicao titulo="Por canal" rows={data.canal} campo="canal" />
            <Distribuicao titulo="Criado por" rows={data.origem} campo="origem" />
          </div>
          <section className="space-y-4">
            <h2 className="font-display text-xl">Prontos para publicar</h2>
            {data.prontos.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {data.prontos.map((item) => (
                  <ConteudoCard key={item.id} item={item} onChanged={reload} />
                ))}
              </div>
            ) : (
              <p className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-10 text-center text-sm text-muted-foreground">
                Nenhum material aprovado ou agendado no momento.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}