import { dayKey } from "./metrics";
import { nomeDoPaciente, nomeValido } from "./nomePaciente";

const DIAS_SEM_RETORNO = 30;
const soma = (lista) => lista.reduce((total, item) => total + (Number(item.valor) || 0), 0);
const porData = (a, b) => new Date(a.data_hora) - new Date(b.data_hora);

export default function calcularPendencias(atendimentos = [], pacientes = []) {
  const hoje = dayKey(new Date());
  const realizados = atendimentos.filter((a) => a.status === "Realizado");

  const notas = realizados.filter((a) => !a.nota_emitida).sort(porData);
  const pagamentos = realizados.filter((a) => !a.pago).sort(porData);
  const vencidas = atendimentos
    .filter(
      (a) => (a.status === "Agendado" || a.status === "Confirmado") && dayKey(a.data_hora) < hoje
    )
    .sort(porData);

  const ultima = new Map();
  realizados.forEach((a) => {
    const chave = a.paciente_id || a.paciente_nome;
    const atual = ultima.get(chave);
    if (!atual || new Date(a.data_hora) > new Date(atual.data_hora)) ultima.set(chave, a);
  });

  const semRetorno = pacientes
    .filter((p) => p.ativo !== false)
    .map((paciente) => {
      const a = ultima.get(paciente.id) || ultima.get(paciente.nome);
      const dias = a
        ? Math.floor((Date.now() - new Date(a.data_hora).getTime()) / 86400000)
        : null;
      return { paciente, dias, ultima: a?.data_hora || null };
    })
    .filter((i) => i.dias !== null && i.dias >= DIAS_SEM_RETORNO)
    .sort((a, b) => (b.dias ?? 99999) - (a.dias ?? 99999));

  const semCadastro = atendimentos.filter(
    (a) => !a.paciente_id && nomeValido(nomeDoPaciente(a.paciente_nome))
  );

  return {
    notas: { itens: notas, qtd: notas.length, valor: soma(notas) },
    pagamentos: { itens: pagamentos, qtd: pagamentos.length, valor: soma(pagamentos) },
    vencidas: { itens: vencidas, qtd: vencidas.length, valor: soma(vencidas) },
    semRetorno: { itens: semRetorno, qtd: semRetorno.length },
    semCadastro: { itens: semCadastro, qtd: semCadastro.length },
    total: notas.length + pagamentos.length + vencidas.length + semCadastro.length,
  };
}