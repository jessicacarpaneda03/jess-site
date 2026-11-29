// Acesso às tabelas do painel do consultório (painel_*). Cada conta só vê os próprios registros (RLS por owner_id).
import type { SupabaseClient } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// As tabelas novas ainda não estão nos tipos gerados pelo Lovable; por isso o cliente sem tipos.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = supabase as unknown as SupabaseClient<any>;

export type Tabela =
  | "painel_planos"
  | "painel_pacientes"
  | "painel_atendimentos"
  | "painel_followups"
  | "painel_lancamentos"
  | "painel_modelos";

export type Row = { id: string; [campo: string]: unknown };

export type Paciente = Row & {
  nome: string; telefone: string | null; email: string | null; cpf: string | null; data_nascimento: string | null;
  cidade: string | null; valor_consulta: number; frequencia: string | null; plano_id: string | null; ativo: boolean; observacoes: string | null;
};
export type Atendimento = Row & {
  paciente_id: string | null; paciente_nome: string; data_hora: string; duracao_min: number; tipo: string; status: string;
  valor: number; pago: boolean; data_pagamento: string | null; forma_pagamento: string | null; regime: string | null;
  nota_emitida: boolean; nota_numero: string | null; origem: string; observacoes: string | null;
};
export type FollowUp = Row & { atendimento_id: string; marco: string; mensagem: string; status: string; enviado_em: string | null; created_at: string };
export type Lancamento = Row & { tipo: string; descricao: string; valor: number; data: string; categoria: string; efetivado: boolean; observacoes: string | null };

const ORDEM: Record<Tabela, { coluna: string; asc: boolean }> = {
  painel_planos: { coluna: "nome", asc: true },
  painel_pacientes: { coluna: "nome", asc: true },
  painel_atendimentos: { coluna: "data_hora", asc: false },
  painel_followups: { coluna: "created_at", asc: false },
  painel_lancamentos: { coluna: "data", asc: false },
  painel_modelos: { coluna: "titulo", asc: true },
};

export function useTabela<T extends Row>(tabela: Tabela) {
  return useQuery({
    queryKey: [tabela],
    queryFn: async () => {
      const { coluna, asc } = ORDEM[tabela];
      const { data, error } = await db.from(tabela).select("*").order(coluna, { ascending: asc });
      if (error) throw error;
      return (data ?? []) as T[];
    },
  });
}

const SO_LEITURA = new Set(["id", "owner_id", "created_at", "updated_at"]);

export function useSalvar(tabela: Tabela) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: Partial<Row>) => {
      const dados = Object.fromEntries(Object.entries(row).filter(([k]) => !SO_LEITURA.has(k)));
      const { error } = row.id
        ? await db.from(tabela).update(dados).eq("id", row.id)
        : await db.from(tabela).insert(dados);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [tabela] }),
  });
}

export function useExcluir(tabela: Tabela) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from(tabela).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [tabela] }),
  });
}
