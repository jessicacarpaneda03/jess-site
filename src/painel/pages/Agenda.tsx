import { useState } from "react";
import { toast } from "sonner";
import { CrudPage, opcoes, type Campo } from "../CrudPage";
import { useSalvar, useTabela, type Atendimento, type Paciente } from "../db";
import { brl, dataHora, diaDe, hojeISO, somarDias } from "../format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const STATUS = ["Agendado", "Confirmado", "Realizado", "Faltou", "Cancelado"];
export const corStatus: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  Agendado: "outline",
  Confirmado: "secondary",
  Realizado: "default",
  Faltou: "destructive",
  Cancelado: "outline",
};

const FILTROS = {
  proximos: { rotulo: "Próximos 7 dias", f: (a: Atendimento) => diaDe(a.data_hora) >= hojeISO() && diaDe(a.data_hora) <= somarDias(hojeISO(), 7) },
  mes: { rotulo: "Este mês", f: (a: Atendimento) => diaDe(a.data_hora).slice(0, 7) === hojeISO().slice(0, 7) },
  faturar: { rotulo: "A faturar", f: (a: Atendimento) => a.status === "Realizado" && (!a.pago || !a.nota_emitida) },
  todos: { rotulo: "Todos", f: () => true },
};

export function useAcoesAtendimento() {
  const salvar = useSalvar("painel_atendimentos");
  return async (a: Atendimento, mudanca: Partial<Atendimento>, msg: string) => {
    try {
      await salvar.mutateAsync({ id: a.id, ...mudanca });
      toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar.");
    }
  };
}

export default function Agenda() {
  const [filtro, setFiltro] = useState<keyof typeof FILTROS>("proximos");
  const { data: pacientes = [] } = useTabela<Paciente>("painel_pacientes");
  const atualizar = useAcoesAtendimento();

  const campos: Campo[] = [
    { nome: "paciente_id", rotulo: "Paciente cadastrado", tipo: "select", opcoes: pacientes.map((p) => ({ valor: p.id, rotulo: p.nome })) },
    { nome: "paciente_nome", rotulo: "Nome (se não tiver cadastro)" },
    { nome: "data_hora", rotulo: "Data e hora", tipo: "datahora", obrigatorio: true },
    { nome: "duracao_min", rotulo: "Duração (min)", tipo: "numero" },
    { nome: "tipo", rotulo: "Tipo", tipo: "select", opcoes: opcoes("Primeira consulta", "Retorno", "Renovação de receita", "Outro") },
    { nome: "status", rotulo: "Status", tipo: "select", opcoes: opcoes(...STATUS) },
    { nome: "valor", rotulo: "Valor", tipo: "dinheiro" },
    { nome: "forma_pagamento", rotulo: "Forma de pagamento", tipo: "select", opcoes: opcoes("Pix", "Cartão", "Dinheiro", "Transferência", "Doctoralia", "Outro") },
    { nome: "pago", rotulo: "Pago", tipo: "bool" },
    { nome: "data_pagamento", rotulo: "Data do pagamento", tipo: "data" },
    { nome: "regime", rotulo: "Nota como", tipo: "select", opcoes: opcoes("PJ", "PF") },
    { nome: "nota_emitida", rotulo: "Nota emitida", tipo: "bool" },
    { nome: "nota_numero", rotulo: "Número da nota" },
    { nome: "origem", rotulo: "Origem", tipo: "select", opcoes: opcoes("Manual", "Google Agenda", "Doctoralia", "Notion") },
    { nome: "observacoes", rotulo: "Observações administrativas", tipo: "textarea" },
  ];

  return (
    <CrudPage<Atendimento>
      tabela="painel_atendimentos"
      titulo="Agenda e faturamento"
      descricao="Consultas, pagamentos e notas PJ/PF."
      campos={campos}
      novo={{ duracao_min: 60, tipo: "Retorno", status: "Agendado", origem: "Manual", pago: false, nota_emitida: false, valor: 0 }}
      filtro={FILTROS[filtro].f}
      busca={(a) => a.paciente_nome}
      preparar={(a) => {
        const p = pacientes.find((x) => x.id === a.paciente_id);
        return {
          ...a,
          paciente_id: a.paciente_id || null,
          paciente_nome: (a.paciente_nome as string) || p?.nome || "Sem nome",
          valor: a.valor || p?.valor_consulta || 0,
          tipo: a.tipo || "Retorno",
          status: a.status || "Agendado",
          origem: a.origem || "Manual",
          forma_pagamento: a.forma_pagamento || null,
          regime: a.regime || null,
          data_pagamento: a.data_pagamento || (a.pago ? hojeISO() : null),
        };
      }}
      topo={
        <div className="mt-6 flex flex-wrap gap-2">
          {Object.entries(FILTROS).map(([k, v]) => (
            <Button key={k} size="sm" variant={filtro === k ? "default" : "outline"} onClick={() => setFiltro(k as keyof typeof FILTROS)}>
              {v.rotulo}
            </Button>
          ))}
        </div>
      }
      colunas={[
        { rotulo: "Quando", render: (a) => <span className="whitespace-nowrap">{dataHora(a.data_hora)}</span> },
        { rotulo: "Paciente", render: (a) => <span className="font-medium">{a.paciente_nome}</span> },
        { rotulo: "Tipo", render: (a) => a.tipo },
        { rotulo: "Status", render: (a) => <Badge variant={corStatus[a.status]}>{a.status}</Badge> },
        { rotulo: "Valor", render: (a) => brl(a.valor) },
        { rotulo: "Pago", render: (a) => (a.pago ? "Sim" : "Não") },
        { rotulo: "Nota", render: (a) => (a.nota_emitida ? `${a.regime ?? ""} ${a.nota_numero ?? "emitida"}` : a.regime ? `${a.regime} pendente` : "") },
      ]}
      acoes={(a) => (
        <span className="mr-1 inline-flex gap-1">
          {a.status !== "Realizado" && a.status !== "Cancelado" ? (
            <Button size="sm" variant="outline" onClick={() => atualizar(a, { status: "Realizado" }, "Consulta marcada como realizada.")}>Realizada</Button>
          ) : null}
          {a.status === "Realizado" && !a.pago ? (
            <Button size="sm" variant="outline" onClick={() => atualizar(a, { pago: true, data_pagamento: hojeISO() }, "Pagamento registrado.")}>Pago</Button>
          ) : null}
          {a.status === "Realizado" && !a.nota_emitida ? (
            <Button size="sm" variant="outline" onClick={() => atualizar(a, { nota_emitida: true }, "Nota marcada como emitida.")}>Nota</Button>
          ) : null}
        </span>
      )}
      vazio="Nenhuma consulta neste filtro."
    />
  );
}
