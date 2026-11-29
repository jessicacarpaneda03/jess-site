import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";
import FollowUpCard from "@/components/followups/FollowUpCard";
import { asList, useAsync } from "@/lib/queries";
import { cn } from "@/lib/utils";

const MARCOS = ["Todos", "D1", "D3", "D7", "D14", "D30"];

export const Route = createFileRoute("/_authed/followups")({
  component: FollowUpsPage,
  head: () => ({ meta: [{ title: "Follow-ups · Dra. Jéssica" }] }),
});

function FollowUpsPage() {
  const [marco, setMarco] = useState("Todos");
  const { data, loading, reload } = useAsync(
    () => base44.entities.FollowUp.filter({ status: "Pendente" }, { sort: "data_atendimento", limit: 100 }),
    []
  );

  const todos = asList(data);
  const lista = marco === "Todos" ? todos : todos.filter((item) => item.marco === marco);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-accent">Cuidado contínuo</p>
        <h1 className="mt-2 font-display text-3xl leading-tight">Follow-ups</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Todos os dias o sistema prepara as mensagens de D1, D3, D7, D14 e D30 na sua voz, a partir dos
          atendimentos realizados. Revise, copie e envie pelo WhatsApp.
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {MARCOS.map((opcao) => (
          <button
            key={opcao}
            type="button"
            onClick={() => setMarco(opcao)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs transition-colors",
              marco === opcao
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border/80 text-muted-foreground hover:text-foreground"
            )}
          >
            {opcao}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : lista.length ? (
        <div className="space-y-3">
          {lista.map((item) => (
            <FollowUpCard key={item.id} followUp={item} onAtualizar={reload} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-border/80 bg-card px-5 py-8 text-center text-sm text-muted-foreground">
          Nenhum follow-up pendente neste marco. As mensagens aparecem aqui automaticamente todos os dias.
        </p>
      )}
    </div>
  );
}