import { defineTool } from "@lovable.dev/mcp-js";
import { runPanelTool, type PainelAccess } from "../access";
import { dateInput } from "../schemas";

const money = (value: number) => Number(value.toFixed(2));

export function createPainelResumoFinanceiroTool(apiKeyAccess?: PainelAccess) {
  return defineTool({
    name: "painel_resumo_financeiro",
    title: "Resumir financeiro do painel",
    description: "Consolida atendimentos por status e pagamento, formas de pagamento e lançamentos financeiros no período.",
    inputSchema: {
      de: dateInput.optional().describe("Data inicial YYYY-MM-DD, inclusive."),
      ate: dateInput.optional().describe("Data final YYYY-MM-DD, inclusive."),
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    handler: async ({ de, ate }, ctx) =>
      runPanelTool(ctx, apiKeyAccess, { ferramenta: "painel_resumo_financeiro", acao: "leitura" }, async ({ db, ownerId }) => {
        let atendimentosQuery = db
          .from("painel_atendimentos")
          .select("status,valor,pago,forma_pagamento")
          .eq("owner_id", ownerId);
        if (de) atendimentosQuery = atendimentosQuery.gte("data_hora", `${de}T00:00:00.000Z`);
        if (ate) atendimentosQuery = atendimentosQuery.lte("data_hora", `${ate}T23:59:59.999Z`);
        let lancamentosQuery = db
          .from("painel_lancamentos")
          .select("tipo,valor,efetivado")
          .eq("owner_id", ownerId);
        if (de) lancamentosQuery = lancamentosQuery.gte("data", de);
        if (ate) lancamentosQuery = lancamentosQuery.lte("data", ate);

        const [{ data: atendimentosData, error: atendimentosError }, { data: lancamentosData, error: lancamentosError }] =
          await Promise.all([atendimentosQuery, lancamentosQuery]);
        if (atendimentosError) throw atendimentosError;
        if (lancamentosError) throw lancamentosError;

        const porStatus: Record<string, { quantidade: number; valor: number }> = {};
        const porFormaPagamento: Record<string, number> = {};
        const pagamento = {
          pago: { quantidade: 0, valor: 0 },
          nao_pago: { quantidade: 0, valor: 0 },
        };
        for (const row of (atendimentosData ?? []) as Array<{ status: string; valor: number | string; pago: boolean; forma_pagamento: string | null }>) {
          const valor = Number(row.valor ?? 0);
          const status = porStatus[row.status] ?? { quantidade: 0, valor: 0 };
          status.quantidade += 1;
          status.valor += valor;
          porStatus[row.status] = status;
          const grupo = row.pago ? pagamento.pago : pagamento.nao_pago;
          grupo.quantidade += 1;
          grupo.valor += valor;
          const forma = row.forma_pagamento ?? "Não informado";
          porFormaPagamento[forma] = (porFormaPagamento[forma] ?? 0) + 1;
        }
        for (const item of Object.values(porStatus)) item.valor = money(item.valor);
        pagamento.pago.valor = money(pagamento.pago.valor);
        pagamento.nao_pago.valor = money(pagamento.nao_pago.valor);

        const lancamentos = {
          quantidade: 0,
          total_entradas: 0,
          total_saidas: 0,
          saldo: 0,
          entradas_efetivadas: 0,
          saidas_efetivadas: 0,
          saldo_efetivado: 0,
        };
        for (const row of (lancamentosData ?? []) as Array<{ tipo: string; valor: number | string; efetivado: boolean }>) {
          const valor = Number(row.valor ?? 0);
          const entrada = row.tipo === "Entrada";
          lancamentos.quantidade += 1;
          if (entrada) lancamentos.total_entradas += valor;
          else lancamentos.total_saidas += valor;
          lancamentos.saldo += entrada ? valor : -valor;
          if (row.efetivado) {
            if (entrada) lancamentos.entradas_efetivadas += valor;
            else lancamentos.saidas_efetivadas += valor;
            lancamentos.saldo_efetivado += entrada ? valor : -valor;
          }
        }
        for (const key of Object.keys(lancamentos) as Array<keyof typeof lancamentos>) {
          if (key !== "quantidade") lancamentos[key] = money(lancamentos[key]);
        }
        return {
          periodo: { de: de ?? null, ate: ate ?? null },
          atendimentos: { por_status: porStatus, por_pagamento: pagamento, quantidade_por_forma_pagamento: porFormaPagamento },
          lancamentos,
        };
      }),
  });
}

export default createPainelResumoFinanceiroTool();
