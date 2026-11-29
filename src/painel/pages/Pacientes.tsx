import { CrudPage, opcoes, type Campo } from "../CrudPage";
import { useTabela, type Paciente, type Row } from "../db";
import { brl, linkWhatsApp, primeiroNome } from "../format";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const FREQUENCIAS = opcoes("Semanal", "Quinzenal", "Mensal", "Avulsa");

export default function Pacientes() {
  const { data: planos = [] } = useTabela<Row & { nome: string }>("painel_planos");
  const nomePlano = (id: string | null) => planos.find((p) => p.id === id)?.nome ?? "";
  const campos: Campo[] = [
    { nome: "nome", rotulo: "Nome", obrigatorio: true, largo: true },
    { nome: "telefone", rotulo: "WhatsApp" },
    { nome: "email", rotulo: "E-mail" },
    { nome: "cpf", rotulo: "CPF (para nota)" },
    { nome: "data_nascimento", rotulo: "Nascimento", tipo: "data" },
    { nome: "cidade", rotulo: "Cidade" },
    { nome: "valor_consulta", rotulo: "Valor da consulta", tipo: "dinheiro" },
    { nome: "frequencia", rotulo: "Frequência de retorno", tipo: "select", opcoes: FREQUENCIAS },
    { nome: "plano_id", rotulo: "Plano", tipo: "select", opcoes: planos.map((p) => ({ valor: p.id, rotulo: p.nome })) },
    { nome: "ativo", rotulo: "Paciente ativo", tipo: "bool" },
    { nome: "observacoes", rotulo: "Observações administrativas", tipo: "textarea" },
  ];
  return (
    <CrudPage<Paciente>
      tabela="painel_pacientes"
      titulo="Pacientes"
      descricao="Cadastro administrativo. Prontuário e anotações clínicas continuam no sistema de prontuário."
      campos={campos}
      novo={{ ativo: true, valor_consulta: 0 }}
      busca={(p) => `${p.nome} ${p.telefone ?? ""} ${p.email ?? ""}`}
      preparar={(p) => ({ ...p, plano_id: p.plano_id || null, frequencia: p.frequencia || null })}
      colunas={[
        { rotulo: "Nome", render: (p) => <span className="font-medium">{p.nome}</span> },
        { rotulo: "WhatsApp", render: (p) => p.telefone },
        { rotulo: "Retorno", render: (p) => p.frequencia },
        { rotulo: "Plano", render: (p) => nomePlano(p.plano_id) },
        { rotulo: "Consulta", render: (p) => brl(p.valor_consulta) },
        { rotulo: "Situação", render: (p) => <Badge variant={p.ativo ? "default" : "outline"}>{p.ativo ? "Ativo" : "Inativo"}</Badge> },
      ]}
      acoes={(p) =>
        p.telefone ? (
          <Button asChild variant="ghost" size="icon" aria-label="Abrir WhatsApp">
            <a href={linkWhatsApp(p.telefone, `Oi, ${primeiroNome(p.nome)}! Aqui é a Dra. Jéssica.`)} target="_blank" rel="noreferrer noopener">
              <MessageCircle className="h-4 w-4" />
            </a>
          </Button>
        ) : null
      }
      vazio="Nenhum paciente cadastrado. Use “Novo” para começar."
    />
  );
}
