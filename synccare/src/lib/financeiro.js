import { addMonths, endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import { base44 } from "@/api/base44Client";
import { asList, useAsync } from "@/lib/queries";

export const SEM_PROJETO = "Sem projeto";

function montarQuery(mes, filtros, inicio = mes) {
  const q = {
    data: { $gte: format(startOfMonth(inicio), "yyyy-MM-dd"), $lte: format(endOfMonth(mes), "yyyy-MM-dd") },
  };
  if (filtros.tipo) q.tipo = filtros.tipo;
  if (filtros.efetivado !== undefined) q.efetivado = filtros.efetivado ? { $ne: false } : false;
  if (filtros.categoria) q.categoria = filtros.categoria;
  if (filtros.projeto === SEM_PROJETO) {
    q.$or = [{ projeto_nome: { $exists: false } }, { projeto_nome: null }, { projeto_nome: "" }];
  } else if (filtros.projeto) q.projeto_nome = filtros.projeto;
  return q;
}

// Agrupa linhas {campo, tipo, sum_valor} em [{nome, entradas, saidas}]
function porGrupo(rows, campo, vazio) {
  const mapa = {};
  rows.forEach((r) => {
    const nome = r[campo] || vazio;
    mapa[nome] ??= { nome, entradas: 0, saidas: 0 };
    mapa[nome][r.tipo === "Entrada" ? "entradas" : "saidas"] += r.sum_valor || 0;
  });
  return Object.values(mapa).sort((a, b) => b.entradas + b.saidas - (a.entradas + a.saidas));
}

function resumo(rows) {
  const soma = (fn) => rows.filter(fn).reduce((s, r) => s + (r.sum_valor || 0), 0);
  const entradas = soma((r) => r.tipo === "Entrada");
  const saidas = soma((r) => r.tipo !== "Entrada");
  return {
    entradas,
    saidas,
    saldo: entradas - saidas,
    status: [
      { nome: "Efetivado", entradas: soma((r) => r.efetivado !== false && r.tipo === "Entrada"), saidas: soma((r) => r.efetivado !== false && r.tipo !== "Entrada") },
      { nome: "Pendente", entradas: soma((r) => r.efetivado === false && r.tipo === "Entrada"), saidas: soma((r) => r.efetivado === false && r.tipo !== "Entrada") },
    ],
  };
}

// Fluxo de caixa dos últimos 6 meses (até o mês selecionado), respeitando os filtros.
export function useFluxoMensal(mes, filtros) {
  return useAsync(async () => {
    const inicio = subMonths(mes, 5);
    const { rows = [] } = await base44.entities.Lancamento.aggregate({
      query: montarQuery(mes, filtros, inicio),
      groupBy: "tipo",
      dateBucket: { field: "data", unit: "month" },
      sum: ["valor"],
    });
    return Array.from({ length: 6 }, (_, i) => {
      const m = addMonths(inicio, i);
      const chave = format(m, "yyyy-MM");
      const soma = (fn) => rows.filter((r) => r.data === chave && fn(r)).reduce((s, r) => s + (r.sum_valor || 0), 0);
      const entradas = soma((r) => r.tipo === "Entrada");
      const saidas = soma((r) => r.tipo !== "Entrada");
      return { mes: format(m, "MMM/yy", { locale: ptBR }), entradas, saidas, saldo: entradas - saidas };
    });
  }, [mes.getTime(), JSON.stringify(filtros)]);
}

export function useFinanceiro(mes, filtros) {
  return useAsync(async () => {
    const E = base44.entities.Lancamento;
    const query = montarQuery(mes, filtros);
    const [geral, categorias, projetos, lista] = await Promise.all([
      E.aggregate({ query, groupBy: ["tipo", "efetivado"], sum: ["valor"] }),
      E.aggregate({ query, groupBy: ["categoria", "tipo"], sum: ["valor"] }),
      E.aggregate({ query, groupBy: ["projeto_nome", "tipo"], sum: ["valor"] }),
      E.filter(query, { sort: "-data", limit: 100 }),
    ]);
    return {
      ...resumo(geral.rows || []),
      categorias: porGrupo(categorias.rows || [], "categoria", "Outros"),
      projetos: porGrupo(projetos.rows || [], "projeto_nome", SEM_PROJETO),
      lancamentos: asList(lista),
    };
  }, [mes.getTime(), JSON.stringify(filtros)]);
}