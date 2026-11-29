import { Copy } from "lucide-react";
import { toast } from "sonner";
import { CrudPage, opcoes, type Campo } from "../CrudPage";
import type { Row } from "../db";
import { Button } from "@/components/ui/button";

type Modelo = Row & { titulo: string; tipo: string; conteudo: string | null };

const campos: Campo[] = [
  { nome: "titulo", rotulo: "Título", obrigatorio: true },
  { nome: "tipo", rotulo: "Tipo", tipo: "select", opcoes: opcoes("Anamnese", "Evolução", "Receita", "Relatório", "Mensagem", "Outro") },
  { nome: "conteudo", rotulo: "Conteúdo", tipo: "textarea" },
];

export default function Modelos() {
  return (
    <CrudPage<Modelo>
      tabela="painel_modelos"
      titulo="Meus modelos"
      descricao="Estruturas de anamnese, evolução, relatórios e mensagens. Use sem dados de paciente."
      campos={campos}
      novo={{ tipo: "Outro" }}
      preparar={(m) => ({ ...m, tipo: m.tipo || "Outro" })}
      busca={(m) => `${m.titulo} ${m.tipo} ${m.conteudo ?? ""}`}
      colunas={[
        { rotulo: "Título", render: (m) => <span className="font-medium">{m.titulo}</span> },
        { rotulo: "Tipo", render: (m) => m.tipo },
        { rotulo: "Prévia", render: (m) => <span className="line-clamp-2 text-muted-foreground">{m.conteudo}</span>, classe: "max-w-md" },
      ]}
      acoes={(m) => (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Copiar"
          onClick={() => navigator.clipboard.writeText(m.conteudo ?? "").then(() => toast.success("Copiado."))}
        >
          <Copy className="h-4 w-4" />
        </Button>
      )}
      vazio="Nenhum modelo salvo ainda."
    />
  );
}
