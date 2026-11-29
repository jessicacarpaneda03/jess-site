import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Plus, Scale, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import LancamentoDialog from "@/components/financeiro/LancamentoDialog";
import PageHeader from "@/components/common/PageHeader";
import MonthSwitcher from "@/components/common/MonthSwitcher";
import KpiCard from "@/components/dashboard/KpiCard";
import BarrasGrupo from "@/components/financeiro/BarrasGrupo";
import FiltroTipoFin from "@/components/financeiro/FiltroTipoFin";
import ListaFinanceiro from "@/components/financeiro/ListaFinanceiro";
import StatusEfetivacao from "@/components/financeiro/StatusEfetivacao";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinanceiro, useFluxoMensal } from "@/lib/financeiro";
import FluxoCaixaChart from "@/components/financeiro/FluxoCaixaChart";
import PizzaFinanceiro from "@/components/financeiro/PizzaFinanceiro";
import { brl } from "@/lib/format";

export const Route = createFileRoute("/_authed/financeiro")({
  component: Financeiro,
  head: () => ({ meta: [{ title: "Financeiro · Dra. Jéssica" }] }),
});

function Financeiro() {
  const [mes, setMes] = useState(() => new Date());
  const [tipo, setTipo] = useState(null);
  const [status, setStatus] = useState(null);
  const [categoria, setCategoria] = useState(null);
  const [projeto, setProjeto] = useState(null);

  const filtros = {
    tipo: tipo || undefined,
    efetivado: status ? status === "Efetivado" : undefined,
    categoria: categoria || undefined,
    projeto: projeto || undefined,
  };
  const [novo, setNovo] = useState(false);
  const { data, loading, reload: recarregar } = useFinanceiro(mes, filtros);
  const fluxo = useFluxoMensal(mes, filtros);
  const reload = () => {
    recarregar();
    fluxo.reload();
  };
  const ativos = [
    categoria && { label: categoria, limpar: () => setCategoria(null) },
    projeto && { label: projeto, limpar: () => setProjeto(null) },
    status && { label: status, limpar: () => setStatus(null) },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Financeiro" title="Entradas e saídas" description="Clique nas barras e nos status para filtrar o painel.">
        <FiltroTipoFin valor={tipo} onChange={setTipo} />
        <MonthSwitcher date={mes} onChange={setMes} />
        <Button onClick={() => setNovo(true)}>
          <Plus /> Novo lançamento
        </Button>
      </PageHeader>
      <LancamentoDialog open={novo} onOpenChange={setNovo} onSaved={reload} />

      {ativos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ativos.map((f) => (
            <button key={f.label} type="button" onClick={f.limpar} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs">
              {f.label} <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}

      {loading && !data ? (
        <Skeleton className="h-72 rounded-3xl" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <KpiCard label="Entradas" value={brl(data.entradas)} icon={ArrowUpRight} />
            <KpiCard label="Saídas" value={brl(data.saidas)} icon={ArrowDownRight} tone="accent" />
            <KpiCard label="Saldo" value={brl(data.saldo)} icon={Scale} tone="dark" />
          </div>
          <FluxoCaixaChart dados={fluxo.data} />
          <div className="grid gap-4 md:grid-cols-2">
            <PizzaFinanceiro
              titulo="Ganhos por categoria"
              dados={data.categorias.map((c) => ({ nome: c.nome, valor: c.entradas }))}
              selecionado={categoria}
              onSelect={setCategoria}
            />
            <PizzaFinanceiro
              titulo="Ganhos por status de efetivação"
              dados={data.status.map((s) => ({ nome: s.nome, valor: s.entradas }))}
              selecionado={status}
              onSelect={setStatus}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BarrasGrupo titulo="Por categoria" dados={data.categorias} selecionado={categoria} onSelect={setCategoria} />
            </div>
            <StatusEfetivacao status={data.status} selecionado={status} onSelect={setStatus} />
          </div>
          <BarrasGrupo titulo="Por projeto" dados={data.projetos} selecionado={projeto} onSelect={setProjeto} />
          <ListaFinanceiro lancamentos={data.lancamentos} />
        </>
      )}
    </div>
  );
}