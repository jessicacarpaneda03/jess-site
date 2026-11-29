import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CalendarPlus, Pencil } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AtendimentoDialog from "@/components/atendimentos/AtendimentoDialog";
import AtendimentoItem from "@/components/atendimentos/AtendimentoItem";
import KpiCard from "@/components/dashboard/KpiCard";
import PacienteDialog from "@/components/pacientes/PacienteDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { brl } from "@/lib/format";
import { isRealizado, soma } from "@/lib/metrics";
import { asList, useAsync } from "@/lib/queries";

export const Route = createFileRoute("/_authed/pacientes/$pacienteId")({
  component: PacienteDetalhe,
  head: () => ({ meta: [{ title: "Paciente · Dra. Jéssica" }] }),
});

function PacienteDetalhe() {
  const { pacienteId } = Route.useParams();
  const [dialog, setDialog] = useState(false);
  const [atendimentoDialog, setAtendimentoDialog] = useState({ open: false, atendimento: null });

  const { data, loading, reload } = useAsync(async () => {
    const [paciente, atendimentos, planos] = await Promise.all([
      base44.entities.Paciente.get(pacienteId),
      base44.entities.Atendimento.filter({ paciente_id: pacienteId }, { sort: "-data_hora", limit: 200 }),
      base44.entities.Plano.list({ sort: "nome", limit: 100 }),
    ]);
    return { paciente, atendimentos: asList(atendimentos), planos: asList(planos) };
  }, [pacienteId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40 rounded-full" />
        <Skeleton className="h-24 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  const paciente = data?.paciente;
  const atendimentos = data?.atendimentos || [];
  const planos = data?.planos || [];

  if (!paciente) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
        <p className="font-display text-lg">Paciente não encontrado</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/pacientes">Voltar para a tabela</Link>
        </Button>
      </div>
    );
  }

  const realizados = atendimentos.filter(isRealizado);
  const recebido = soma(realizados.filter((a) => a.pago), (a) => a.valor);
  const aReceber = soma(realizados.filter((a) => !a.pago), (a) => a.valor);
  const notasPendentes = realizados.filter((a) => !a.nota_emitida).length;

  return (
    <div className="space-y-8">
      <Link
        to="/pacientes"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Tabela de pacientes
      </Link>

      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
            {paciente.ativo === false ? "Inativo" : "Em acompanhamento"} ·{" "}
            {paciente.frequencia || "Avulsa"}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{paciente.nome}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {paciente.plano_nome || "Sem plano"} · {brl(paciente.valor_sessao)} por consulta
          </p>
          {paciente.telefone || paciente.email ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {[paciente.telefone, paciente.email].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setDialog(true)}>
            <Pencil className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Editar
          </Button>
          <Button onClick={() => setAtendimentoDialog({ open: true, atendimento: null })}>
            <CalendarPlus className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Atendimento
          </Button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Consultas realizadas" value={realizados.length} hint="no histórico" />
        <KpiCard label="Recebido" value={brl(recebido)} hint="consultas pagas" />
        <KpiCard label="Em aberto" value={brl(aReceber)} hint="aguardando pagamento" tone="accent" />
        <KpiCard label="Notas pendentes" value={notasPendentes} hint="sem emissão" tone="dark" />
      </div>

      {paciente.observacoes ? (
        <section className="rounded-3xl border border-border/70 bg-card p-5">
          <h2 className="font-display text-base">Observações</h2>
          <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
            {paciente.observacoes}
          </p>
        </section>
      ) : null}

      <section className="overflow-hidden rounded-3xl border border-border/70 bg-card">
        <div className="border-b border-border/60 px-5 py-4">
          <h2 className="font-display text-base">Histórico de atendimentos</h2>
          <p className="text-[11px] text-muted-foreground">
            Toque no nome para editar ou registre no item
          </p>
        </div>
        {atendimentos.length ? (
          atendimentos.map((atendimento) => (
            <AtendimentoItem
              key={atendimento.id}
              atendimento={atendimento}
              onChanged={reload}
              onEdit={(a) => setAtendimentoDialog({ open: true, atendimento: a })}
            />
          ))
        ) : (
          <p className="px-5 py-12 text-center text-xs text-muted-foreground">
            Nenhum atendimento registrado para este paciente.
          </p>
        )}
      </section>

      <PacienteDialog
        open={dialog}
        onOpenChange={setDialog}
        paciente={paciente}
        planos={planos}
        onSaved={reload}
      />
      <AtendimentoDialog
        open={atendimentoDialog.open}
        onOpenChange={(open) => setAtendimentoDialog((prev) => ({ ...prev, open }))}
        atendimento={atendimentoDialog.atendimento}
        pacientes={[paciente]}
        onSaved={reload}
      />
    </div>
  );
}