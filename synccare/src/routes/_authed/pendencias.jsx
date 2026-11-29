import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import NotaFiscalDialog from "@/components/notas/NotaFiscalDialog";
import BotaoAcao from "@/components/pendencias/BotaoAcao";
import ConfirmacoesPendentes from "@/components/pendencias/ConfirmacoesPendentes";
import EventosAgenda from "@/components/pendencias/EventosAgenda";
import GrupoAtendimentos from "@/components/pendencias/GrupoAtendimentos";
import ResumoPendencias from "@/components/pendencias/ResumoPendencias";
import SemCadastro from "@/components/pendencias/SemCadastro";
import SemRetorno from "@/components/pendencias/SemRetorno";
import usePainelData from "@/hooks/usePainelData";
import calcularPendencias from "@/lib/pendencias";

export const Route = createFileRoute("/_authed/pendencias")({
  component: Pendencias,
  head: () => ({ meta: [{ title: "Pendências · Dra. Jéssica" }] }),
});

function Pendencias() {
  const { data, loading, reload } = usePainelData();
  const [nota, setNota] = useState(null);
  const p = useMemo(
    () => calcularPendencias(data?.atendimentos || [], data?.pacientes || []),
    [data]
  );

  const atualizar = async (id, dados) => {
    await base44.entities.Atendimento.update(id, dados);
    reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Central de comando"
        title="Pendências"
        description="O que depende de você, calculado a partir da sua agenda, dos pagamentos e das notas."
      />

      <ResumoPendencias pendencias={p} loading={loading} />

      <GrupoAtendimentos
        loading={loading}
        titulo="Pagamentos em aberto"
        descricao="Consultas realizadas que ainda não foram pagas"
        grupo={p.pagamentos}
        vazio="Nenhum pagamento em aberto."
        acoes={(a) => (
          <BotaoAcao
            tone="ok"
            onClick={() => atualizar(a.id, { pago: true, status: "Realizado" })}
          >
            Confirmar pagamento
          </BotaoAcao>
        )}
      />

      <GrupoAtendimentos
        loading={loading}
        titulo="Notas a emitir"
        descricao="Consultas realizadas sem nota — as PJ são emitidas no site da Alume"
        grupo={p.notas}
        vazio="Nenhuma nota pendente."
        acoes={(a) => <BotaoAcao onClick={() => setNota(a)}>Registrar emissão</BotaoAcao>}
      />

      <GrupoAtendimentos
        loading={loading}
        titulo="Agendadas vencidas"
        descricao="Passaram do dia e continuam como agendadas"
        grupo={p.vencidas}
        vazio="Nenhuma consulta vencida."
        acoes={(a) => (
          <>
            <BotaoAcao tone="ok" onClick={() => atualizar(a.id, { status: "Realizado" })}>
              Aconteceu
            </BotaoAcao>
            <BotaoAcao tone="warn" onClick={() => atualizar(a.id, { status: "Faltou" })}>
              Faltou
            </BotaoAcao>
          </>
        )}
      />

      {loading ? null : <ConfirmacoesPendentes onChanged={reload} />}
      {loading ? null : <SemRetorno grupo={p.semRetorno} />}
      {loading ? null : <SemCadastro grupo={p.semCadastro} onChanged={reload} />}

      {loading ? null : (
        <EventosAgenda
          atendimentos={data?.atendimentos || []}
          pacientes={data?.pacientes || []}
        />
      )}

      <NotaFiscalDialog
        open={!!nota}
        onOpenChange={(aberta) => !aberta && setNota(null)}
        atendimento={nota}
        onSaved={reload}
      />
    </div>
  );
}