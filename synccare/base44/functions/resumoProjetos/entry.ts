import { createClientFromRequest } from "npm:@base44/sdk";

const STATUS_ATIVOS = ["Planejamento", "Em andamento"];

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

const brl = (valor) =>
  (Number(valor) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Meses do projeto: do cadastro até o prazo (mínimo 1, máximo 24).
const mesesDoProjeto = (projeto) => {
  const inicio = new Date(projeto.created_date || Date.now()).getTime();
  const fim = projeto.prazo ? new Date(projeto.prazo).getTime() : Date.now();
  const dias = Math.max(0, fim - inicio) / 86400000;
  return Math.min(24, Math.max(1, Math.ceil(dias / 30)));
};

// Total lançado por projeto e conclusão com base no plano associado.
function resumirProjetos(projetos = [], lancamentos = [], planos = []) {
  const planoPorId = new Map(planos.map((plano) => [plano.id, plano]));
  const movimentos = new Map();

  lancamentos.forEach((lancamento) => {
    if (!lancamento.projeto_id) return;
    const atual = movimentos.get(lancamento.projeto_id) || { entradas: 0, saidas: 0, qtd: 0 };
    const valor = Number(lancamento.valor) || 0;
    if (lancamento.tipo === "Entrada") atual.entradas += valor;
    else atual.saidas += valor;
    atual.qtd += 1;
    movimentos.set(lancamento.projeto_id, atual);
  });

  return projetos.map((projeto) => {
    const mov = movimentos.get(projeto.id) || { entradas: 0, saidas: 0, qtd: 0 };
    const plano = planoPorId.get(projeto.plano_id) || null;
    const meta = plano ? Number(plano.valor_mensal || 0) * mesesDoProjeto(projeto) : 0;
    const conclusao = meta > 0 ? Math.min(100, Math.round((mov.entradas / meta) * 100)) : null;

    return {
      nome: projeto.nome,
      total: mov.entradas + mov.saidas,
      entradas: mov.entradas,
      saldo: mov.entradas - mov.saidas,
      conclusao,
    };
  });
}

// Resumo semanal: total lançado por projeto ativo e conclusão pelo plano associado.
export default async function (req) {
  const base44 = createClientFromRequest(req);

  const chamador = await base44.auth.me().catch(() => null);
  if (chamador && chamador.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const projetos = asList(
    await base44.asServiceRole.entities.Projeto.list({ sort: "nome", limit: 200 })
  ).filter((projeto) => STATUS_ATIVOS.includes(projeto.status));
  const lancamentos = asList(await base44.asServiceRole.entities.Lancamento.list({ limit: 2000 }));
  const planos = asList(await base44.asServiceRole.entities.Plano.list({ limit: 200 }));

  const resumo = resumirProjetos(projetos, lancamentos, planos);
  const totalGeral = resumo.reduce((soma, item) => soma + item.total, 0);

  const linhas = resumo
    .map(
      (item) =>
        `${item.nome} · ganhos ${brl(item.entradas)} · saldo ${brl(item.saldo)} · ${
          item.conclusao === null ? "sem plano associado" : `${item.conclusao}% concluído`
        }`
    )
    .join("<br>") || "Nenhum projeto ativo no momento.";

  // Indicadores de ganhos dos últimos 7 dias.
  const dia = (ms) => new Date(ms).toISOString().slice(0, 10);
  const semana = { data: { $gte: dia(Date.now() - 6 * 86400000), $lte: dia(Date.now()) } };
  const { rows = [] } = await base44.asServiceRole.entities.Lancamento.aggregate({
    query: semana,
    groupBy: ["tipo", "efetivado"],
    sum: ["valor"],
  });
  const soma = (fn) => rows.filter(fn).reduce((s, r) => s + (r.sum_valor || 0), 0);
  const ganhos = soma((r) => r.tipo === "Entrada" && r.efetivado !== false);
  const aReceber = soma((r) => r.tipo === "Entrada" && r.efetivado === false);
  const gastos = soma((r) => r.tipo !== "Entrada" && r.efetivado !== false);

  const admins = await base44.asServiceRole.entities.User.filter({ role: "admin" });
  const admin = (Array.isArray(admins) ? admins : []).find((usuario) => usuario.email);

  const periodo = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return Response.json({
    periodo,
    projetos: resumo.length,
    total_geral: totalGeral,
    total_formatado: brl(totalGeral),
    linhas,
    ganhos_semana: brl(ganhos),
    a_receber_semana: brl(aReceber),
    gastos_semana: brl(gastos),
    saldo_semana: brl(ganhos - gastos),
    email_admin: admin?.email || "",
  });
}