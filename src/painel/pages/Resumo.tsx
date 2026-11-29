import { Link } from "react-router-dom";
import { useTabela, type Atendimento, type FollowUp, type Paciente } from "../db";
import { brl, dataBR, dataHora, diaDe, diasEntre, hojeISO, hora, somarDias } from "../format";
import { Cartao } from "./Financeiro";
import { corStatus, useAcoesAtendimento } from "./Agenda";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function Bloco({ titulo, qtd, link, children }: { titulo: string; qtd: number; link: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg">{titulo}</h2>
        <Badge variant={qtd ? "secondary" : "outline"}>{qtd}</Badge>
      </div>
      <div className="mt-3 space-y-2 text-sm">{qtd ? children : <p className="text-muted-foreground">Tudo em dia.</p>}</div>
      {qtd > 5 ? (
        <Link to={link} className="mt-3 inline-block text-xs text-primary underline underline-offset-4">Ver todos</Link>
      ) : null}
    </div>
  );
}

export default function Resumo() {
  const { data: atends = [] } = useTabela<Atendimento>("painel_atendimentos");
  const { data: pacientes = [] } = useTabela<Paciente>("painel_pacientes");
  const { data: fups = [] } = useTabela<FollowUp>("painel_followups");
  const atualizar = useAcoesAtendimento();
  const hoje = hojeISO();
  const mes = hoje.slice(0, 7);

  const ativos = (a: Atendimento) => a.status === "Agendado" || a.status === "Confirmado";
  const deHoje = atends.filter((a) => diaDe(a.data_hora) === hoje && a.status !== "Cancelado").sort((x, y) => x.data_hora.localeCompare(y.data_hora));
  const semana = atends.filter((a) => ativos(a) && diaDe(a.data_hora) > hoje && diaDe(a.data_hora) <= somarDias(hoje, 7));
  const realizados = atends.filter((a) => a.status === "Realizado");
  const aReceber = realizados.filter((a) => !a.pago);
  const semNota = realizados.filter((a) => !a.nota_emitida);
  const vencidas = atends.filter((a) => ativos(a) && diaDe(a.data_hora) < hoje);
  const recebidoMes = atends.filter((a) => a.pago && (a.data_pagamento ?? diaDe(a.data_hora)).slice(0, 7) === mes).reduce((s, a) => s + Number(a.valor), 0);
  const fupsPendentes = fups.filter((f) => f.status === "Pendente").length;

  const ultima = new Map<string, string>();
  for (const a of realizados) {
    if (!a.paciente_id) continue;
    const d = diaDe(a.data_hora);
    if (!ultima.has(a.paciente_id) || d > ultima.get(a.paciente_id)!) ultima.set(a.paciente_id, d);
  }
  const temFutura = new Set(atends.filter((a) => ativos(a) && diaDe(a.data_hora) >= hoje).map((a) => a.paciente_id));
  const semRetorno = pacientes
    .filter((p) => p.ativo && ultima.has(p.id) && !temFutura.has(p.id) && diasEntre(ultima.get(p.id)!, hoje) >= 30)
    .map((p) => ({ p, dias: diasEntre(ultima.get(p.id)!, hoje) }))
    .sort((a, b) => b.dias - a.dias);

  const dataLonga = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" });

  return (
    <section>
      <p className="text-sm text-muted-foreground">{dataLonga.charAt(0).toUpperCase() + dataLonga.slice(1)}</p>
      <h1 className="mt-1 text-3xl md:text-4xl">Resumo do consultório</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Cartao rotulo="Consultas hoje" valor={String(deHoje.length)} detalhe={`${semana.length} nos próximos 7 dias`} />
        <Cartao rotulo="Recebido no mês" valor={brl(recebidoMes)} />
        <Cartao rotulo="A receber" valor={brl(aReceber.reduce((s, a) => s + Number(a.valor), 0))} detalhe={`${aReceber.length} consulta(s)`} />
        <Cartao rotulo="Follow-ups para revisar" valor={String(fupsPendentes)} detalhe={`${semNota.length} nota(s) a emitir`} />
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg">Hoje</h2>
          <Button asChild size="sm" variant="outline"><Link to="/painel/agenda">Abrir agenda</Link></Button>
        </div>
        {deHoje.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nenhuma consulta marcada para hoje.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border/60">
            {deHoje.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span><span className="font-medium">{hora(a.data_hora)}</span> · {a.paciente_nome} <span className="text-muted-foreground">({a.tipo})</span></span>
                <span className="flex items-center gap-2">
                  <Badge variant={corStatus[a.status]}>{a.status}</Badge>
                  {ativos(a) ? <Button size="sm" variant="outline" onClick={() => atualizar(a, { status: "Realizado" }, "Consulta realizada.")}>Realizada</Button> : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <h2 className="mt-10 text-2xl">Pendências</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Bloco titulo="Pagamentos a confirmar" qtd={aReceber.length} link="/painel/agenda">
          {aReceber.slice(0, 5).map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-2">
              <span>{a.paciente_nome} · {dataBR(diaDe(a.data_hora))} · {brl(a.valor)}</span>
              <Button size="sm" variant="outline" onClick={() => atualizar(a, { pago: true, data_pagamento: hoje }, "Pagamento registrado.")}>Pago</Button>
            </div>
          ))}
        </Bloco>
        <Bloco titulo="Notas a emitir" qtd={semNota.length} link="/painel/agenda">
          {semNota.slice(0, 5).map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-2">
              <span>{a.paciente_nome} · {dataBR(diaDe(a.data_hora))} · {a.regime ?? "PJ/PF?"}</span>
              <Button size="sm" variant="outline" onClick={() => atualizar(a, { nota_emitida: true }, "Nota marcada como emitida.")}>Emitida</Button>
            </div>
          ))}
        </Bloco>
        <Bloco titulo="Consultas sem desfecho" qtd={vencidas.length} link="/painel/agenda">
          {vencidas.slice(0, 5).map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-2">
              <span>{a.paciente_nome} · {dataHora(a.data_hora)}</span>
              <span className="flex gap-1">
                <Button size="sm" variant="outline" onClick={() => atualizar(a, { status: "Realizado" }, "Consulta realizada.")}>Realizada</Button>
                <Button size="sm" variant="ghost" onClick={() => atualizar(a, { status: "Faltou" }, "Falta registrada.")}>Faltou</Button>
              </span>
            </div>
          ))}
        </Bloco>
        <Bloco titulo="Sem retorno marcado há 30+ dias" qtd={semRetorno.length} link="/painel/pacientes">
          {semRetorno.slice(0, 5).map(({ p, dias }) => (
            <div key={p.id} className="flex items-center justify-between gap-2">
              <span>{p.nome}</span>
              <span className="text-muted-foreground">{dias} dias</span>
            </div>
          ))}
        </Bloco>
      </div>
    </section>
  );
}
