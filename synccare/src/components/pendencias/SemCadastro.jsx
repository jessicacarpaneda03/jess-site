import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { dataCurta } from "@/lib/format";
import { nomeDoPaciente, nomeValido, normalizaNome } from "@/lib/nomePaciente";
import { cadastrarPacientesSemCadastro } from "@/lib/pacientes-fns";
import PendenciaSecao from "./PendenciaSecao";

export default function SemCadastro({ grupo, onChanged }) {
  const cadastrar = useServerFn(cadastrarPacientesSemCadastro);
  const [salvando, setSalvando] = useState("");

  const porNome = new Map();
  grupo.itens.forEach((a) => {
    const nome = nomeDoPaciente(a.paciente_nome);
    if (!nomeValido(nome)) return;
    const chave = normalizaNome(nome);
    const atual = porNome.get(chave) || { nome, nomes: [], qtd: 0, recente: a.data_hora };
    if (!atual.nomes.includes(a.paciente_nome)) atual.nomes.push(a.paciente_nome);
    atual.qtd += 1;
    if (new Date(a.data_hora) > new Date(atual.recente)) atual.recente = a.data_hora;
    porNome.set(chave, atual);
  });

  const nomes = [...porNome.values()].sort((a, b) => new Date(b.recente) - new Date(a.recente));

  const salvar = async (item) => {
    setSalvando(item ? item.nome : "todos");
    try {
      const resultado = await cadastrar({ data: item ? { nomes: item.nomes } : {} });
      toast.success(
        resultado.criados
          ? `${resultado.criados} paciente(s) cadastrado(s) e ${resultado.vinculados} consulta(s) vinculada(s).`
          : "Nenhum cadastro novo — as consultas já estão vinculadas."
      );
      onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Não foi possível cadastrar agora.");
    } finally {
      setSalvando("");
    }
  };

  return (
    <PendenciaSecao
      titulo="Consultas sem cadastro"
      descricao="Primeiras consultas que ainda não têm ficha de paciente"
      qtd={nomes.length}
    >
      {nomes.length ? (
        <div>
          {nomes.map((item) => (
            <div
              key={item.nome}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border/60 px-6 py-3 last:border-0"
            >
              <span className="min-w-0 flex-1 truncate text-sm">{item.nome}</span>
              <span className="text-[11px] text-muted-foreground">
                {item.qtd} consulta{item.qtd === 1 ? "" : "s"} · última em {dataCurta(item.recente)}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={Boolean(salvando)}
                onClick={() => salvar(item)}
              >
                {salvando === item.nome ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UserPlus className="h-3.5 w-3.5" strokeWidth={1.8} />
                )}
                Cadastrar
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
            <Link to="/pacientes" className="text-[11px] text-accent hover:underline">
              Abrir a tabela de pacientes
            </Link>
            <Button size="sm" disabled={Boolean(salvando)} onClick={() => salvar(null)}>
              {salvando === "todos" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UserPlus className="h-3.5 w-3.5" strokeWidth={1.8} />
              )}
              Cadastrar todos os {nomes.length}
            </Button>
          </div>
        </div>
      ) : (
        <p className="px-6 py-6 text-sm text-muted-foreground">
          Todas as consultas estão vinculadas a um paciente.
        </p>
      )}
    </PendenciaSecao>
  );
}