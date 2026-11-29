import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ConfirmacaoLinha from "@/components/pendencias/ConfirmacaoLinha";
import PendenciaSecao from "@/components/pendencias/PendenciaSecao";
import { enviarAvisoConfirmacao } from "@/lib/confirmacao-fns";
import { abrirConversaComPaciente } from "@/lib/conversas";
import { asList } from "@/lib/queries";
import { cn } from "@/lib/utils";

const JANELA_MS = 48 * 3600 * 1000;
const ORDEM = { semResposta: 0, aguardando: 1, confirmado: 2 };
const ENCERRADOS = ["Cancelado", "Faltou", "Realizado"];

const estadoDe = (atendimento) => {
  if (atendimento.alerta_confirmacao) return "semResposta";
  if (atendimento.status === "Confirmado") return "confirmado";
  return "aguardando";
};

export default function ConfirmacoesPendentes({ onChanged }) {
  const [itens, setItens] = useState(null);
  const [enviando, setEnviando] = useState("");
  const enviar = useServerFn(enviarAvisoConfirmacao);
  const navigate = useNavigate();

  const carregar = () => {
    const agora = new Date();
    base44.entities.Atendimento.filter(
      {
        data_hora: {
          $gte: agora.toISOString(),
          $lte: new Date(agora.getTime() + JANELA_MS).toISOString(),
        },
      },
      { sort: "data_hora", limit: 100 }
    )
      .then((resultado) =>
        setItens(
          asList(resultado)
            .filter(
              (a) =>
                a.confirmacao_enviada_em || a.alerta_confirmacao || a.status === "Confirmado"
            )
            .filter((a) => !ENCERRADOS.includes(a.status))
            .map((a) => ({ ...a, estado: estadoDe(a) }))
            .sort(
              (a, b) =>
                ORDEM[a.estado] - ORDEM[b.estado] ||
                new Date(a.data_hora) - new Date(b.data_hora)
            )
        )
      )
      .catch(() => setItens([]));
  };

  useEffect(() => {
    carregar();
  }, []);

  const contagem = useMemo(() => {
    const total = { confirmado: 0, aguardando: 0, semResposta: 0 };
    (itens || []).forEach((item) => {
      total[item.estado] += 1;
    });
    return total;
  }, [itens]);

  const responder = async (atendimento) => {
    try {
      const conversaId = await abrirConversaComPaciente(atendimento.paciente_nome);
      if (conversaId) navigate({ to: "/whatsapp", search: { conversa: conversaId } });
    } catch {
      toast.error("Não foi possível abrir a conversa.");
    }
  };

  const enviarEmail = async (atendimento) => {
    setEnviando(atendimento.id);
    try {
      const resultado = await enviar({ data: { id: atendimento.id } });
      if (resultado?.ok) {
        toast.success("E-mail enviado para o paciente.");
        carregar();
        onChanged?.();
      } else {
        toast.error(
          resultado?.motivo === "sem_email"
            ? "Este paciente não tem e-mail cadastrado."
            : "Não foi possível enviar o e-mail."
        );
      }
    } catch {
      toast.error("Não foi possível enviar o e-mail.");
    } finally {
      setEnviando("");
    }
  };

  const resolver = async (atendimento) => {
    await base44.entities.Atendimento.update(atendimento.id, { alerta_confirmacao: false });
    carregar();
    onChanged?.();
  };

  return (
    <PendenciaSecao
      titulo="Confirmações dos próximos atendimentos"
      descricao="Acompanhe quem já confirmou e quem ainda não respondeu"
      qtd={contagem.semResposta}
    >
      <div className="grid grid-cols-3 divide-x divide-border/60 border-b border-border/60">
        {[
          { rotulo: "Confirmados", valor: contagem.confirmado, cor: "text-emerald-700" },
          { rotulo: "Aguardando", valor: contagem.aguardando, cor: "text-sky-700" },
          { rotulo: "Sem resposta", valor: contagem.semResposta, cor: "text-amber-700" },
        ].map((coluna) => (
          <div key={coluna.rotulo} className="px-3 py-3 text-center">
            <p className={cn("font-display text-xl tabular-nums", coluna.cor)}>{coluna.valor}</p>
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {coluna.rotulo}
            </p>
          </div>
        ))}
      </div>

      {itens === null ? (
        <p className="px-6 py-6 text-xs text-muted-foreground">Carregando…</p>
      ) : itens.length === 0 ? (
        <p className="px-6 py-6 text-xs text-muted-foreground">
          Nenhum pedido de confirmação em andamento nas próximas 48 horas.
        </p>
      ) : (
        <ul className="divide-y divide-border/60">
          {itens.map((atendimento) => (
            <ConfirmacaoLinha
              key={atendimento.id}
              atendimento={atendimento}
              estado={atendimento.estado}
              enviando={enviando}
              onResponder={responder}
              onEnviarEmail={enviarEmail}
              onResolver={resolver}
            />
          ))}
        </ul>
      )}
    </PendenciaSecao>
  );
}