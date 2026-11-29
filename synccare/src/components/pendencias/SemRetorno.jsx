import { Link } from "@tanstack/react-router";
import { dataCurta } from "@/lib/format";
import PendenciaSecao from "./PendenciaSecao";

export default function SemRetorno({ grupo }) {
  return (
    <PendenciaSecao
      titulo="Pacientes sem retorno"
      descricao="Sem consulta realizada nos últimos 30 dias"
      qtd={grupo.qtd}
    >
      {grupo.itens.length ? (
        <div>
          {grupo.itens.slice(0, 15).map(({ paciente, dias, ultima }) => (
            <Link
              key={paciente.id}
              to="/pacientes/$pacienteId"
              params={{ pacienteId: paciente.id }}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border/60 px-6 py-3 last:border-0 hover:bg-secondary/40"
            >
              <span className="min-w-0 flex-1 truncate text-sm">{paciente.nome}</span>
              <span className="text-[11px] text-muted-foreground">
                {ultima ? `última consulta em ${dataCurta(ultima)}` : "sem consulta registrada"}
              </span>
              <span className="rounded-full border border-border/80 px-2 py-0.5 text-[10px] tabular-nums text-muted-foreground">
                {dias === null ? "—" : `${dias} dias`}
              </span>
            </Link>
          ))}
          {grupo.itens.length > 15 ? (
            <p className="px-6 py-3 text-[11px] text-muted-foreground">
              + {grupo.itens.length - 15} pacientes na tabela de pacientes.
            </p>
          ) : null}
        </div>
      ) : (
        <p className="px-6 py-6 text-sm text-muted-foreground">Todos em acompanhamento em dia.</p>
      )}
    </PendenciaSecao>
  );
}