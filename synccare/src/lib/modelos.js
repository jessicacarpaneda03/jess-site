import { brl, dataBR, hora, primeiroNome } from "@/lib/format";
import { dayKey } from "@/lib/metrics";

export const VARIAVEIS = [
  "paciente",
  "primeiro_nome",
  "telefone",
  "email",
  "cpf",
  "nascimento",
  "plano",
  "frequencia",
  "data",
  "hora",
  "tipo",
  "modalidade",
  "valor",
  "nota",
  "hoje",
  "link_confirmacao",
];

export function preencherModelo(conteudo, dados) {
  return String(conteudo || "").replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (_, chave) => {
    const valor = dados[chave.toLowerCase()];
    return valor === undefined || valor === null ? "" : String(valor);
  });
}

export function dadosModelo(paciente, atendimento) {
  const nome = paciente?.nome || atendimento?.paciente_nome || "";

  return {
    paciente: nome,
    primeiro_nome: primeiroNome(nome),
    telefone: paciente?.telefone || "",
    email: paciente?.email || "",
    cpf: paciente?.cpf || "",
    nascimento: paciente?.data_nascimento ? dataBR(paciente.data_nascimento) : "",
    plano: paciente?.plano_nome || "",
    frequencia: paciente?.frequencia || "",
    data: atendimento ? dataBR(atendimento.data_hora) : dataBR(dayKey(new Date())),
    hora: atendimento ? hora(atendimento.data_hora) : "",
    tipo: atendimento?.tipo_consulta || "",
    modalidade: atendimento?.modalidade || "",
    valor: brl(atendimento?.valor ?? paciente?.valor_sessao ?? 0),
    nota: atendimento?.nota_numero || "",
    hoje: new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(new Date()),
  };
}