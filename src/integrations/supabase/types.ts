export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      painel_ai_acessos: {
        Row: {
          acao: string
          alvo_id: string | null
          cliente: string | null
          criado_em: string
          ferramenta: string
          id: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          alvo_id?: string | null
          cliente?: string | null
          criado_em?: string
          ferramenta: string
          id?: string
          owner_id?: string
        }
        Update: {
          acao?: string
          alvo_id?: string | null
          cliente?: string | null
          criado_em?: string
          ferramenta?: string
          id?: string
          owner_id?: string
        }
        Relationships: []
      }
      painel_api_keys: {
        Row: {
          criado_em: string
          escopo: string
          id: string
          key_hash: string
          nome: string
          owner_id: string
          prefixo: string
          revogada_em: string | null
          ultimo_uso: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          escopo?: string
          id?: string
          key_hash: string
          nome: string
          owner_id?: string
          prefixo: string
          revogada_em?: string | null
          ultimo_uso?: string | null
        }
        Update: {
          criado_em?: string
          escopo?: string
          id?: string
          key_hash?: string
          nome?: string
          owner_id?: string
          prefixo?: string
          revogada_em?: string | null
          ultimo_uso?: string | null
        }
        Relationships: []
      }
      painel_atendimentos: {
        Row: {
          created_at: string
          data_hora: string
          data_pagamento: string | null
          duracao_min: number
          forma_pagamento: string | null
          id: string
          nota_emitida: boolean
          nota_numero: string | null
          observacoes: string | null
          origem: string
          owner_id: string
          paciente_id: string | null
          paciente_nome: string
          pago: boolean
          regime: string | null
          status: string
          tipo: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_hora: string
          data_pagamento?: string | null
          duracao_min?: number
          forma_pagamento?: string | null
          id?: string
          nota_emitida?: boolean
          nota_numero?: string | null
          observacoes?: string | null
          origem?: string
          owner_id?: string
          paciente_id?: string | null
          paciente_nome: string
          pago?: boolean
          regime?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Update: {
          created_at?: string
          data_hora?: string
          data_pagamento?: string | null
          duracao_min?: number
          forma_pagamento?: string | null
          id?: string
          nota_emitida?: boolean
          nota_numero?: string | null
          observacoes?: string | null
          origem?: string
          owner_id?: string
          paciente_id?: string | null
          paciente_nome?: string
          pago?: boolean
          regime?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "painel_atendimentos_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "painel_pacientes"
            referencedColumns: ["id"]
          },
        ]
      }
      painel_followups: {
        Row: {
          atendimento_id: string
          created_at: string
          enviado_em: string | null
          id: string
          marco: string
          mensagem: string
          owner_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          atendimento_id: string
          created_at?: string
          enviado_em?: string | null
          id?: string
          marco: string
          mensagem: string
          owner_id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          atendimento_id?: string
          created_at?: string
          enviado_em?: string | null
          id?: string
          marco?: string
          mensagem?: string
          owner_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "painel_followups_atendimento_id_fkey"
            columns: ["atendimento_id"]
            isOneToOne: false
            referencedRelation: "painel_atendimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      painel_lancamentos: {
        Row: {
          categoria: string
          created_at: string
          data: string
          descricao: string
          efetivado: boolean
          id: string
          observacoes: string | null
          owner_id: string
          tipo: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          created_at?: string
          data?: string
          descricao: string
          efetivado?: boolean
          id?: string
          observacoes?: string | null
          owner_id?: string
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Update: {
          categoria?: string
          created_at?: string
          data?: string
          descricao?: string
          efetivado?: boolean
          id?: string
          observacoes?: string | null
          owner_id?: string
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Relationships: []
      }
      painel_modelos: {
        Row: {
          conteudo: string | null
          created_at: string
          id: string
          owner_id: string
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conteudo?: string | null
          created_at?: string
          id?: string
          owner_id?: string
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          conteudo?: string | null
          created_at?: string
          id?: string
          owner_id?: string
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      painel_pacientes: {
        Row: {
          ativo: boolean
          cidade: string | null
          cpf: string | null
          created_at: string
          data_nascimento: string | null
          email: string | null
          frequencia: string | null
          id: string
          nome: string
          observacoes: string | null
          owner_id: string
          plano_id: string | null
          telefone: string | null
          updated_at: string
          valor_consulta: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cidade?: string | null
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          email?: string | null
          frequencia?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          owner_id?: string
          plano_id?: string | null
          telefone?: string | null
          updated_at?: string
          valor_consulta?: number
        }
        Update: {
          ativo?: boolean
          cidade?: string | null
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          email?: string | null
          frequencia?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          owner_id?: string
          plano_id?: string | null
          telefone?: string | null
          updated_at?: string
          valor_consulta?: number
        }
        Relationships: [
          {
            foreignKeyName: "painel_pacientes_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "painel_planos"
            referencedColumns: ["id"]
          },
        ]
      }
      painel_planos: {
        Row: {
          ativo: boolean
          consultas_mes: number
          created_at: string
          descricao: string | null
          frequencia: string
          id: string
          nome: string
          observacoes: string | null
          owner_id: string
          updated_at: string
          valor_mensal: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          consultas_mes?: number
          created_at?: string
          descricao?: string | null
          frequencia?: string
          id?: string
          nome: string
          observacoes?: string | null
          owner_id?: string
          updated_at?: string
          valor_mensal?: number
        }
        Update: {
          ativo?: boolean
          consultas_mes?: number
          created_at?: string
          descricao?: string | null
          frequencia?: string
          id?: string
          nome?: string
          observacoes?: string | null
          owner_id?: string
          updated_at?: string
          valor_mensal?: number
        }
        Relationships: []
      }
      quick_reply_override_audit: {
        Row: {
          action: string
          changed_at: string
          changed_by: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          override_id: string
          reply_id: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          override_id: string
          reply_id: string
          user_id: string
          version: number
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          override_id?: string
          reply_id?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      quick_reply_overrides: {
        Row: {
          active: boolean | null
          created_at: string
          expires_at: string | null
          id: string
          label: string | null
          reply_id: string
          tag: string | null
          text: string
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          reply_id: string
          tag?: string | null
          text: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          active?: boolean | null
          created_at?: string
          expires_at?: string | null
          id?: string
          label?: string | null
          reply_id?: string
          tag?: string | null
          text?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
