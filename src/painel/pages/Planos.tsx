import { CrudPage, type Campo } from "../CrudPage";
import { FREQUENCIAS } from "./Pacientes";
import { brl } from "../format";
import type { Row } from "../db";
import { Badge } from "@/components/ui/badge";

type Plano = Row & { nome: string; descricao: string | null; valor_mensal: number; consultas_mes: number; frequencia: string; ativo: boolean };

const campos: Campo[] = [
  { nome: "nome", rotulo: "Nome do plano", obrigatorio: true, largo: true },
  { nome: "valor_mensal", rotulo: "Valor mensal", tipo: "dinheiro" },
  { nome: "consultas_mes", rotulo: "Consultas por mês", tipo: "numero" },
  { nome: "frequencia", rotulo: "Frequência", tipo: "select", opcoes: FREQUENCIAS },
  { nome: "ativo", rotulo: "Plano ativo", tipo: "bool" },
  { nome: "descricao", rotulo: "O que inclui", tipo: "textarea" },
  { nome: "observacoes", rotulo: "Observações", tipo: "textarea" },
];

export default function Planos() {
  return (
    <CrudPage<Plano>
      tabela="painel_planos"
      titulo="Planos de acompanhamento"
      descricao="Planos, valores e frequência de retorno."
      campos={campos}
      novo={{ ativo: true, consultas_mes: 1, frequencia: "Mensal", valor_mensal: 0 }}
      preparar={(p) => ({ ...p, frequencia: p.frequencia || "Mensal" })}
      colunas={[
        { rotulo: "Plano", render: (p) => <span className="font-medium">{p.nome}</span> },
        { rotulo: "Valor mensal", render: (p) => brl(p.valor_mensal) },
        { rotulo: "Consultas/mês", render: (p) => p.consultas_mes },
        { rotulo: "Frequência", render: (p) => p.frequencia },
        { rotulo: "Situação", render: (p) => <Badge variant={p.ativo ? "default" : "outline"}>{p.ativo ? "Ativo" : "Inativo"}</Badge> },
      ]}
      vazio="Nenhum plano cadastrado ainda."
    />
  );
}
