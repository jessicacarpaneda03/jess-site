import { hora } from "@/lib/format";
import { dayKey } from "@/lib/metrics";

const PALAVRAS = [
  "sess",
  "atendimento",
  "consulta",
  "terapia",
  "psico",
  "paciente",
  "supervis",
  "avaliac",
];

const normaliza = (texto) =>
  (texto || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// Anota cada evento da Google Agenda com o paciente encontrado (se houver)
// e com uma estimativa de "é atendimento?" para pré-selecionar a lista.
export function classificarEventos(eventos = [], pacientes = []) {
  return eventos.map((evento) => {
    const titulo = normaliza(evento.titulo);

    const paciente = pacientes.find((p) => {
      const nome = normaliza(p.nome);
      if (nome.length < 4) return false;
      if (titulo.includes(nome)) return true;
      const primeiro = nome.split(" ")[0];
      return primeiro.length >= 4 && titulo.includes(primeiro);
    });

    const provavel = Boolean(paciente) || PALAVRAS.some((palavra) => titulo.includes(palavra));
    const duracaoMin = evento.fim
      ? Math.max(15, Math.round((new Date(evento.fim) - new Date(evento.inicio)) / 60000))
      : 50;

    return { ...evento, pacienteNome: paciente?.nome || "", provavel, duracaoMin };
  });
}

// Remove eventos que já existem como atendimento (mesmo dia e horário).
export function eventosSemDuplicata(eventos = [], atendimentos = []) {
  return eventos.filter(
    (evento) =>
      !atendimentos.some(
        (a) => dayKey(a.data_hora) === dayKey(evento.inicio) && hora(a.data_hora) === hora(evento.inicio)
      )
  );
}