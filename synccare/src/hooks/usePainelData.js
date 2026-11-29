import { base44 } from "@/api/base44Client";
import { addMonths, dayKey, endOfMonth, startOfMonth } from "@/lib/metrics";
import { asList, useAsync } from "@/lib/queries";

export default function usePainelData() {
  return useAsync(async () => {
    const hoje = new Date();
    const inicio = addMonths(startOfMonth(hoje), -5);
    const fim = addMonths(endOfMonth(hoje), 1);

    const [atendimentos, lancamentos, pacientes, notas] = await Promise.all([
      base44.entities.Atendimento.filter(
        { data_hora: { $gte: inicio.toISOString(), $lt: fim.toISOString() } },
        { sort: "data_hora", limit: 1000 }
      ),
      base44.entities.Lancamento.filter(
        { data: { $gte: dayKey(inicio), $lt: dayKey(fim) } },
        { sort: "-data", limit: 500 }
      ),
      base44.entities.Paciente.list({ sort: "nome", limit: 300 }),
      base44.entities.Atendimento.aggregate({
        query: { status: "Realizado" },
        groupBy: "nota_emitida",
        sum: ["valor"],
      }),
    ]);

    const linhas = notas?.rows || [];
    const emitidas = linhas.find((linha) => linha.nota_emitida === true) || {};
    const pendentes = linhas.find((linha) => linha.nota_emitida !== true) || {};

    return {
      atendimentos: asList(atendimentos),
      lancamentos: asList(lancamentos),
      pacientes: asList(pacientes),
      notasTotais: {
        emitidas: { qtd: emitidas.count || 0, valor: emitidas.sum_valor || 0 },
        pendentes: { qtd: pendentes.count || 0, valor: pendentes.sum_valor || 0 },
      },
    };
  }, []);
}