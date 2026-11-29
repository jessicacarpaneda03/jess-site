import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import DoctoraliaCard from "@/components/sincronizar/DoctoraliaCard";
import GoogleAgendaCard from "@/components/sincronizar/GoogleAgendaCard";
import NotionAgendaCard from "@/components/sincronizar/NotionAgendaCard";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/sincronizar")({
  component: Sincronizar,
  head: () => ({ meta: [{ title: "Sincronizar agenda · Dra. Jéssica" }] }),
});

function Sincronizar() {
  const { data, reload } = useAsync(
    async () => asList(await base44.entities.Paciente.list({ sort: "nome", limit: 300 })),
    []
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Integrações"
        title="Sincronizar agenda"
        description="Google Agenda, Notion e Doctoralia se complementam: um traz o horário, o outro traz a lista de pacientes."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <GoogleAgendaCard pacientes={data || []} onImported={reload} />
        <NotionAgendaCard pacientes={data || []} onImported={reload} />
        <DoctoraliaCard pacientes={data || []} onImported={reload} />
      </div>

      <p className="rounded-3xl border border-border/70 bg-card/60 px-5 py-4 text-xs leading-relaxed text-muted-foreground">
        Os atendimentos importados entram como “Agendado” e podem ser ajustados no painel. Pacientes
        novos são criados automaticamente e você completa os dados depois na Tabela de Pacientes.
      </p>
    </div>
  );
}