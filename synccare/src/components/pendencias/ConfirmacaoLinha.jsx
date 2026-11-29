import BotaoAcao from "@/components/pendencias/BotaoAcao";
import { dataLonga, hora } from "@/lib/format";
import { cn } from "@/lib/utils";

const ESTADOS = {
  confirmado: { rotulo: "Confirmado", classe: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  aguardando: { rotulo: "Aguardando", classe: "border-sky-200 bg-sky-50 text-sky-700" },
  semResposta: { rotulo: "Sem resposta", classe: "border-amber-200 bg-amber-50 text-amber-700" },
};

const desde = (iso) => {
  if (!iso) return "";
  const horas = Math.floor((Date.now() - new Date(iso).getTime()) / 3600000);
  if (horas < 1) return "pedido agora";
  return `pedido há ${horas}h`;
};

export default function ConfirmacaoLinha({
  atendimento,
  estado,
  enviando,
  onResponder,
  onEnviarEmail,
  onResolver,
}) {
  const estilo = ESTADOS[estado];

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">{atendimento.paciente_nome}</p>
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-[10px] font-medium",
              estilo.classe
            )}
          >
            {estilo.rotulo}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {dataLonga(atendimento.data_hora)} às {hora(atendimento.data_hora)}
          {estado === "aguardando" ? ` · ${desde(atendimento.confirmacao_enviada_em)}` : ""}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <BotaoAcao onClick={() => onResponder(atendimento)}>Responda</BotaoAcao>
        {estado === "semResposta" ? (
          <>
            <BotaoAcao
              onClick={() => onEnviarEmail(atendimento)}
              disabled={enviando === atendimento.id}
            >
              {enviando === atendimento.id ? "Enviando…" : "Enviar e-mail"}
            </BotaoAcao>
            <BotaoAcao tone="ok" onClick={() => onResolver(atendimento)}>
              Já resolvi
            </BotaoAcao>
          </>
        ) : null}
      </div>
    </li>
  );
}