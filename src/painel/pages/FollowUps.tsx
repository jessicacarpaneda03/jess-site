import { useMemo, useState } from "react";
import { Copy, MessageCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { db, useSalvar, useTabela, type Atendimento, type FollowUp, type Paciente } from "../db";
import { MARCOS, textoFollowUp } from "../followups";
import { dataBR, diaDe, hojeISO, linkWhatsApp, primeiroNome, somarDias } from "../format";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function FollowUps() {
  const qc = useQueryClient();
  const { data: fups = [], isLoading } = useTabela<FollowUp>("painel_followups");
  const { data: atends = [] } = useTabela<Atendimento>("painel_atendimentos");
  const { data: pacientes = [] } = useTabela<Paciente>("painel_pacientes");
  const salvar = useSalvar("painel_followups");
  const [ver, setVer] = useState<"Pendente" | "Enviado" | "Ignorado">("Pendente");
  const [textos, setTextos] = useState<Record<string, string>>({});
  const [gerando, setGerando] = useState(false);

  const atendPorId = useMemo(() => new Map(atends.map((a) => [a.id, a])), [atends]);
  const pacPorId = useMemo(() => new Map(pacientes.map((p) => [p.id, p])), [pacientes]);
  const lista = fups.filter((f) => f.status === ver);

  /** Para cada consulta realizada nos últimos 31 dias, prepara só o marco mais recente que já venceu. */
  async function gerar() {
    setGerando(true);
    const hoje = hojeISO();
    const existentes = new Set(fups.map((f) => `${f.atendimento_id}:${f.marco}`));
    const novos: Record<string, string>[] = [];
    for (const a of atends) {
      if (a.status !== "Realizado") continue;
      const dia = diaDe(a.data_hora);
      if (dia < somarDias(hoje, -31)) continue;
      const vencido = [...MARCOS].reverse().find((m) => somarDias(dia, m.dias) <= hoje);
      if (!vencido || existentes.has(`${a.id}:${vencido.marco}`)) continue;
      novos.push({ atendimento_id: a.id, marco: vencido.marco, mensagem: textoFollowUp(vencido.marco, primeiroNome(a.paciente_nome)) });
    }
    if (novos.length) {
      const { error } = await db.from("painel_followups").upsert(novos, { onConflict: "atendimento_id,marco", ignoreDuplicates: true });
      if (error) toast.error(error.message);
      else toast.success(`${novos.length} mensagem(ns) preparada(s) para revisar.`);
      qc.invalidateQueries({ queryKey: ["painel_followups"] });
    } else toast.info("Nenhum follow-up novo para hoje.");
    setGerando(false);
  }

  async function marcar(f: FollowUp, status: string) {
    const mensagem = textos[f.id] ?? f.mensagem;
    try {
      await salvar.mutateAsync({ id: f.id, status, mensagem, enviado_em: status === "Enviado" ? new Date().toISOString() : null });
      toast.success(status === "Enviado" ? "Marcado como enviado." : status === "Ignorado" ? "Ignorado." : "Voltou para pendentes.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar.");
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl">Follow-ups</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Mensagens de D1 a D30 depois das consultas realizadas. Nada é enviado sozinho: você revisa, abre o WhatsApp e marca como enviado.
          </p>
        </div>
        <Button onClick={gerar} disabled={gerando}>
          <RefreshCw className={`mr-1 h-4 w-4 ${gerando ? "animate-spin" : ""}`} /> Preparar os de hoje
        </Button>
      </div>

      <div className="mt-6 flex gap-2">
        {(["Pendente", "Enviado", "Ignorado"] as const).map((s) => (
          <Button key={s} size="sm" variant={ver === s ? "default" : "outline"} onClick={() => setVer(s)}>
            {s === "Pendente" ? "Para revisar" : s === "Enviado" ? "Enviados" : "Ignorados"} ({fups.filter((f) => f.status === s).length})
          </Button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {isLoading ? <p className="text-sm text-muted-foreground">Carregando…</p> : null}
        {!isLoading && lista.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
            {ver === "Pendente" ? "Nada para revisar. Use “Preparar os de hoje” depois de marcar consultas como realizadas." : "Nada aqui ainda."}
          </p>
        ) : null}
        {lista.map((f) => {
          const a = atendPorId.get(f.atendimento_id);
          const p = a?.paciente_id ? pacPorId.get(a.paciente_id) : undefined;
          const texto = textos[f.id] ?? f.mensagem;
          return (
            <article key={f.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-foreground">
                  {a?.paciente_nome ?? "Consulta removida"}{" "}
                  <span className="text-sm font-normal text-muted-foreground">· consulta de {a ? dataBR(diaDe(a.data_hora)) : "?"}</span>
                </p>
                <Badge variant="secondary">{f.marco}</Badge>
              </div>
              <Textarea
                className="mt-3"
                rows={3}
                value={texto}
                readOnly={f.status !== "Pendente"}
                onChange={(e) => setTextos((t) => ({ ...t, [f.id]: e.target.value }))}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {f.status === "Pendente" ? (
                  <>
                    <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(texto).then(() => toast.success("Copiado."))}>
                      <Copy className="mr-1 h-4 w-4" /> Copiar
                    </Button>
                    {p?.telefone ? (
                      <Button asChild size="sm" variant="outline">
                        <a href={linkWhatsApp(p.telefone, texto)} target="_blank" rel="noreferrer noopener">
                          <MessageCircle className="mr-1 h-4 w-4" /> Abrir no WhatsApp
                        </a>
                      </Button>
                    ) : (
                      <span className="self-center text-xs text-muted-foreground">Sem WhatsApp no cadastro</span>
                    )}
                    <Button size="sm" onClick={() => marcar(f, "Enviado")}>Marcar como enviado</Button>
                    <Button size="sm" variant="ghost" onClick={() => marcar(f, "Ignorado")}>Ignorar</Button>
                  </>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => marcar(f, "Pendente")}>Voltar para revisar</Button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
