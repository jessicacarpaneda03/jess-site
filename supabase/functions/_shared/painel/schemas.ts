import { z } from "zod";

export const dateInput = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a data no formato YYYY-MM-DD.")
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Data inválida.");

export const dateTimeInput = z
  .string()
  .min(1)
  .max(40)
  .refine((value) => !Number.isNaN(Date.parse(value)), "Use data e hora ISO 8601 válidas.");

export const limitInput = z.number().int().min(1).max(200).default(50);

export const atendimentoStatus = z.enum(["Agendado", "Confirmado", "Realizado", "Faltou", "Cancelado"]);
export const followupStatus = z.enum(["Pendente", "Enviado", "Ignorado"]);
export const followupMarco = z.enum(["D1", "D3", "D7", "D14", "D30"]);

export const atendimentoListFields =
  "id,paciente_id,paciente_nome,data_hora,duracao_min,tipo,status,valor,pago,origem";

export const atendimentoUpdateShape = {
  paciente_id: z.string().uuid().nullish(),
  paciente_nome: z.string().trim().min(1).max(200).optional(),
  data_hora: dateTimeInput.optional(),
  duracao_min: z.number().int().min(1).max(1440).optional(),
  tipo: z.enum(["Primeira consulta", "Retorno", "Renovação de receita", "Outro"]).optional(),
  status: atendimentoStatus.optional(),
  valor: z.number().min(0).max(99999999.99).optional(),
  pago: z.boolean().optional(),
  data_pagamento: dateInput.nullish(),
  forma_pagamento: z.enum(["Pix", "Cartão", "Dinheiro", "Transferência", "Doctoralia", "Outro"]).nullish(),
  regime: z.enum(["PJ", "PF"]).nullish(),
  nota_emitida: z.boolean().optional(),
  nota_numero: z.string().max(100).nullish(),
  origem: z.enum(["Manual", "Google Agenda", "Doctoralia", "Notion"]).optional(),
  observacoes: z.string().max(10000).nullish(),
};

export const atendimentoCreateShape = {
  ...atendimentoUpdateShape,
  paciente_nome: z.string().trim().min(1).max(200),
  data_hora: dateTimeInput,
};

export function withoutUndefined<T extends Record<string, unknown>>(input: T): Partial<T> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined)) as Partial<T>;
}
