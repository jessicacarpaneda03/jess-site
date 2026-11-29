import { base44 } from "@/api/base44Client";

export async function importarAtendimentos(rows, pacientes, origem) {
  const limpos = (rows || []).filter((row) => row.paciente_nome?.trim() && row.data_hora);
  if (!limpos.length) return 0;

  const mapa = new Map((pacientes || []).map((p) => [p.nome.trim().toLowerCase(), p]));
  const faltantes = [
    ...new Set(limpos.map((row) => row.paciente_nome.trim())),
  ].filter((nome) => !mapa.has(nome.toLowerCase()));

  if (faltantes.length) {
    const criados = await base44.entities.Paciente.bulkCreate(
      faltantes.map((nome) => ({ nome, ativo: true, frequencia: "Avulsa", valor_sessao: 0 }))
    );
    (criados || []).forEach((paciente) => mapa.set(paciente.nome.trim().toLowerCase(), paciente));
  }

  const registros = limpos.map((row) => {
    const paciente = mapa.get(row.paciente_nome.trim().toLowerCase());
    return {
      paciente_id: paciente?.id || "",
      paciente_nome: paciente?.nome || row.paciente_nome.trim(),
      data_hora: row.data_hora,
      duracao_min: row.duracao_min || 50,
      modalidade: "Online",
      status: "Agendado",
      valor: Number(row.valor) || Number(paciente?.valor_sessao) || 0,
      pago: false,
      nota_emitida: false,
      origem,
      observacoes: row.observacoes || "",
      google_event_id: row.google_event_id || "",
    };
  });

  await base44.entities.Atendimento.bulkCreate(registros);
  return registros.length;
}