CREATE TABLE public.painel_ai_acessos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid(),
  cliente TEXT,
  ferramenta TEXT NOT NULL,
  alvo_id UUID,
  acao TEXT NOT NULL CHECK (acao IN ('leitura','escrita')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.painel_ai_acessos TO authenticated;
GRANT ALL ON public.painel_ai_acessos TO service_role;
ALTER TABLE public.painel_ai_acessos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Dono lê os próprios acessos de IA"
ON public.painel_ai_acessos FOR SELECT TO authenticated
USING (auth.uid() = owner_id);

CREATE POLICY "Dono registra os próprios acessos de IA"
ON public.painel_ai_acessos FOR INSERT TO authenticated
WITH CHECK (auth.uid() = owner_id);

CREATE INDEX painel_ai_acessos_owner_criado ON public.painel_ai_acessos (owner_id, criado_em DESC);

CREATE TABLE public.painel_api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid(),
  nome TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  prefixo TEXT NOT NULL,
  escopo TEXT NOT NULL DEFAULT 'leitura' CHECK (escopo IN ('leitura')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  revogada_em TIMESTAMPTZ,
  ultimo_uso TIMESTAMPTZ
);

GRANT SELECT, INSERT, UPDATE ON public.painel_api_keys TO authenticated;
GRANT ALL ON public.painel_api_keys TO service_role;
ALTER TABLE public.painel_api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Dono lê as próprias chaves"
ON public.painel_api_keys FOR SELECT TO authenticated
USING (auth.uid() = owner_id);

CREATE POLICY "Dono cria as próprias chaves"
ON public.painel_api_keys FOR INSERT TO authenticated
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Dono revoga as próprias chaves"
ON public.painel_api_keys FOR UPDATE TO authenticated
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

CREATE INDEX painel_api_keys_owner_criado ON public.painel_api_keys (owner_id, criado_em DESC);