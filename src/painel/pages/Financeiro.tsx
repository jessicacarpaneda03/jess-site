import { useState } from "react";
import { CrudPage, opcoes, type Campo } from "../CrudPage";
import { useTabela, type Atendimento, type Lancamento } from "../db";
import { brl, dataBR, diaDe, hojeISO } from "../format";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const campos: Campo[] = [
  { nome: "tipo", rotulo: "Tipo", tipo: "select", opcoes: opcoes("Entrada", "Saída") },
  { nome: "descricao", rotulo: "Descrição", obrigatorio: true },
  { nome: "valor", rotulo: "Valor", tipo: "dinheiro" },
  { nome: "data", rotulo: "Data", tipo: "data" },
  {
    nome: "categoria",
    rotulo: "Categoria",
    tipo: "select",
    opcoes: opcoes("Consulta", "Doctoralia", "Impostos", "Contabilidade", "Software", "Marketing", "Formação", "Aluguel", "Outros"),
  },
  { nome: "efetivado", rotulo: "Já foi pago/recebido", tipo: "bool" },
  { nome: "observacoes", rotulo: "Observações", tipo: "textarea" },
];

export function Cartao({ rotulo, valor, detalhe }: { rotulo: string; valor: string; detalhe?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{rotulo}</p>
      <p className="mt-2 font-display text-2xl text-foreground">{valor}</p>
      {detalhe ? <p className="mt-1 text-xs text-muted-foreground">{detalhe}</p> : null}
    </div>
  );
}

export default function Financeiro() {
  const [mes, setMes] = useState(hojeISO().slice(0, 7));
  const { data: lancs = [] } = useTabela<Lancamento>("painel_lancamentos");
  const { data: atends = [] } = useTabela<Atendimento>("painel_atendimentos");

  const doMes = lancs.filter((l) => l.data?.slice(0, 7) === mes);
  const consultasPagas = atends.filter((a) => a.pago && (a.data_pagamento ?? diaDe(a.data_hora)).slice(0, 7) === mes);
  const recebidoConsultas = consultasPagas.reduce((s, a) => s + Number(a.valor), 0);
  const entradas = doMes.filter((l) => l.tipo === "Entrada" && l.efetivado).reduce((s, l) => s + Number(l.valor), 0);
  const saidas = doMes.filter((l) => l.tipo === "Saída" && l.efetivado).reduce((s, l) => s + Number(l.valor), 0);
  const aPagar = doMes.filter((l) => l.tipo === "Saída" && !l.efetivado).reduce((s, l) => s + Number(l.valor), 0);
  const realizadosMes = atends.filter((a) => a.status === "Realizado" && diaDe(a.data_hora).slice(0, 7) === mes);
  const notaPJ = realizadosMes.filter((a) => a.nota_emitida && a.regime === "PJ").length;
  const notaPF = realizadosMes.filter((a) => a.nota_emitida && a.regime === "PF").length;
  const semNota = realizadosMes.filter((a) => !a.nota_emitida).length;

  return (
    <CrudPage<Lancamento>
      tabela="painel_lancamentos"
      titulo="Financeiro"
      descricao="Consultas pagas entram sozinhas no resumo. Aqui você lança as outras entradas e as despesas."
      campos={campos}
      novo={{ tipo: "Saída", data: hojeISO(), categoria: "Outros", efetivado: true, valor: 0 }}
      preparar={(l) => ({ ...l, tipo: l.tipo || "Saída", categoria: l.categoria || "Outros", data: l.data || hojeISO() })}
      filtro={(l) => l.data?.slice(0, 7) === mes}
      busca={(l) => `${l.descricao} ${l.categoria}`}
      topo={
        <>
          <div className="mt-6 flex items-center gap-3">
            <label htmlFor="mes" className="text-sm text-muted-foreground">Mês</label>
            <Input id="mes" type="month" className="w-44" value={mes} onChange={(e) => setMes(e.target.value || hojeISO().slice(0, 7))} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Cartao rotulo="Consultas recebidas" valor={brl(recebidoConsultas)} detalhe={`${consultasPagas.length} consulta(s) paga(s)`} />
            <Cartao rotulo="Outras entradas" valor={brl(entradas)} />
            <Cartao rotulo="Saídas pagas" valor={brl(saidas)} detalhe={aPagar ? `${brl(aPagar)} ainda a pagar` : undefined} />
            <Cartao rotulo="Saldo do mês" valor={brl(recebidoConsultas + entradas - saidas)} detalhe={`Notas: ${notaPJ} PJ, ${notaPF} PF, ${semNota} sem nota`} />
          </div>
        </>
      }
      colunas={[
        { rotulo: "Data", render: (l) => dataBR(l.data) },
        { rotulo: "Descrição", render: (l) => <span className="font-medium">{l.descricao}</span> },
        { rotulo: "Categoria", render: (l) => l.categoria },
        { rotulo: "Tipo", render: (l) => <Badge variant={l.tipo === "Entrada" ? "default" : "outline"}>{l.tipo}</Badge> },
        { rotulo: "Valor", render: (l) => brl(l.valor) },
        { rotulo: "Situação", render: (l) => (l.efetivado ? "Efetivado" : "Previsto") },
      ]}
      vazio="Nenhum lançamento neste mês."
    />
  );
}
