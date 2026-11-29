import { Skeleton } from "@/components/ui/skeleton";
import LinhaAtendimento from "./LinhaAtendimento";
import PendenciaSecao from "./PendenciaSecao";

export default function GrupoAtendimentos({
  titulo,
  descricao,
  grupo,
  acoes,
  loading,
  vazio,
  limite = 12,
}) {
  const itens = grupo?.itens || [];
  return (
    <PendenciaSecao titulo={titulo} descricao={descricao} qtd={grupo?.qtd ?? 0} valor={grupo?.valor}>
      {loading ? (
        <div className="space-y-2 p-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ) : itens.length ? (
        <div>
          {itens.slice(0, limite).map((atendimento) => (
            <LinhaAtendimento key={atendimento.id} atendimento={atendimento}>
              {acoes?.(atendimento)}
            </LinhaAtendimento>
          ))}
          {itens.length > limite ? (
            <p className="px-6 py-3 text-[11px] text-muted-foreground">
              + {itens.length - limite} registros — abra a agenda para ver todos.
            </p>
          ) : null}
        </div>
      ) : (
        <p className="px-6 py-6 text-sm text-muted-foreground">{vazio || "Nada aqui."}</p>
      )}
    </PendenciaSecao>
  );
}