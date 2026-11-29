-- Painel do consultório (migração do SyncCare para o dashboard).
-- Cada registro pertence a quem o criou (owner_id) e só essa conta lê e altera.

CREATE TABLE public.painel_planos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  descricao TEXT,
  valor_mensal NUMERIC(10,2) NOT NULL DEFAULT 0,
  consultas_mes INTEGER NOT NULL DEFAULT 1,
  frequencia TEXT NOT NULL DEFAULT 'Mensal' CHECK (frequencia IN ('Semanal','Quinzenal','Mensal','Avulsa')),
  ativo BOOLEAN NOT NULL DEFAULT true,
  observacoes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.painel_pacientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  cpf TEXT,
  data_nascimento DATE,
  cidade TEXT,
  valor_consulta NUMERIC(10,2) NOT NULL DEFAULT 0,
  frequencia TEXT CHECK (frequencia IN ('Semanal','Quinzenal','Mensal','Avulsa')),
  plano_id UUID REFERENCES public.painel_planos(id) ON DELETE SET NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  observacoes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.painel_atendimentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  paciente_id UUID REFERENCES public.painel_pacientes(id) ON DELETE SET NULL,
  paciente_nome TEXT NOT NULL,
  data_hora TIMESTAMPTZ NOT NULL,
  duracao_min INTEGER NOT NULL DEFAULT 60,
  tipo TEXT NOT NULL DEFAULT 'Retorno' CHECK (tipo IN ('Primeira consulta','Retorno','Renovação de receita','Outro')),
  status TEXT NOT NULL DEFAULT 'Agendado' CHECK (status IN ('Agendado','Confirmado','Realizado','Faltou','Cancelado')),
  valor NUMERIC(10,2) NOT NULL DEFAULT 0,
  pago BOOLEAN NOT NULL DEFAULT false,
  data_pagamento DATE,
  forma_pagamento TEXT CHECK (forma_pagamento IN ('Pix','Cartão','Dinheiro','Transferência','Doctoralia','Outro')),
  regime TEXT CHECK (regime IN ('PJ','PF')),
  nota_emitida BOOLEAN NOT NULL DEFAULT false,
  nota_numero TEXT,
  origem TEXT NOT NULL DEFAULT 'Manual' CHECK (origem IN ('Manual','Google Agenda','Doctoralia','Notion')),
  observacoes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX painel_atendimentos_owner_data ON public.painel_atendimentos (owner_id, data_hora);

CREATE TABLE public.painel_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  atendimento_id UUID NOT NULL REFERENCES public.painel_atendimentos(id) ON DELETE CASCADE,
  marco TEXT NOT NULL CHECK (marco IN ('D1','D3','D7','D14','D30')),
  mensagem TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Pendente','Enviado','Ignorado')),
  enviado_em TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (atendimento_id, marco)
);

CREATE TABLE public.painel_lancamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL DEFAULT 'Saída' CHECK (tipo IN ('Entrada','Saída')),
  descricao TEXT NOT NULL,
  valor NUMERIC(10,2) NOT NULL DEFAULT 0,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  categoria TEXT NOT NULL DEFAULT 'Outros',
  efetivado BOOLEAN NOT NULL DEFAULT true,
  observacoes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.painel_modelos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'Outro' CHECK (tipo IN ('Anamnese','Evolução','Receita','Relatório','Mensagem','Outro')),
  conteudo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['painel_planos','painel_pacientes','painel_atendimentos','painel_followups','painel_lancamentos','painel_modelos'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Dono gerencia os próprios registros" ON public.%I FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id)', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at()', t || '_set_updated_at', t);
  END LOOP;
END $$;
