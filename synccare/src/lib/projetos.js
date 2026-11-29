export const STATUS_ATIVOS = ["Planejamento", "Em andamento"];

// Meses do projeto: do cadastro até o prazo (mínimo 1, máximo 24).
export const mesesDoProjeto = (projeto) => {
  const inicio = new Date(projeto.created_date || Date.now()).getTime();
  const fim = projeto.prazo ? new Date(projeto.prazo).getTime() : Date.now();
  const dias = Math.max(0, fim - inicio) / 86400000;
  return Math.min(24, Math.max(1, Math.ceil(dias / 30)));
};

// Total lançado por projeto e conclusão com base no plano associado.
export function resumirProjetos(projetos = [], lancamentos = [], planos = []) {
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
      id: projeto.id,
      nome: projeto.nome,
      descricao: projeto.descricao || "",
      observacoes: projeto.observacoes || "",
      status: projeto.status,
      prazo: projeto.prazo || "",
      plano_id: projeto.plano_id || "",
      plano_nome: projeto.plano_nome || "",
      plano: plano?.nome || projeto.plano_nome || "",
      entradas: mov.entradas,
      saidas: mov.saidas,
      total: mov.entradas + mov.saidas,
      qtd: mov.qtd,
      meta,
      conclusao,
    };
  });
}