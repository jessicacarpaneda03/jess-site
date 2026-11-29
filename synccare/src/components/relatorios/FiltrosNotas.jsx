import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const FILTROS_INICIAIS = {
  ano: "todos",
  mes: "todos",
  dia: "",
  paciente: "",
  plano: "todos",
  valorMin: "",
  valorMax: "",
};

export const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export default function FiltrosNotas({ filtros, setFiltros, anos, planos, onLimpar }) {
  const mudar = (campo, valor) => setFiltros((atual) => ({ ...atual, [campo]: valor }));
  const ativo = Object.keys(FILTROS_INICIAIS).some(
    (campo) => filtros[campo] !== FILTROS_INICIAIS[campo]
  );

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" strokeWidth={1.7} />
          <h2 className="font-display text-base">Filtros</h2>
        </div>
        {ativo ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onLimpar}
            className="h-7 gap-1 text-[11px] text-muted-foreground"
          >
            <X className="h-3 w-3" strokeWidth={2} />
            Limpar
          </Button>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="space-y-1.5">
          <Label className="text-[11px] text-muted-foreground">Ano</Label>
          <Select value={filtros.ano} onValueChange={(valor) => mudar("ano", valor)}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os anos</SelectItem>
              {anos.map((ano) => (
                <SelectItem key={ano} value={ano}>
                  {ano}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] text-muted-foreground">Mês</Label>
          <Select value={filtros.mes} onValueChange={(valor) => mudar("mes", valor)}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os meses</SelectItem>
              {MESES.map((nome, indice) => (
                <SelectItem key={nome} value={String(indice)}>
                  {nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] text-muted-foreground">Dia</Label>
          <Input
            type="date"
            className="h-9"
            value={filtros.dia}
            onChange={(event) => mudar("dia", event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] text-muted-foreground">Paciente</Label>
          <Input
            className="h-9"
            placeholder="Nome do paciente"
            value={filtros.paciente}
            onChange={(event) => mudar("paciente", event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] text-muted-foreground">Plano</Label>
          <Select value={filtros.plano} onValueChange={(valor) => mudar("plano", valor)}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os planos</SelectItem>
              {planos.map((plano) => (
                <SelectItem key={plano.id} value={plano.id}>
                  {plano.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] text-muted-foreground">Valor (R$)</Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="0"
              step="1"
              placeholder="mín."
              className="h-9"
              value={filtros.valorMin}
              onChange={(event) => mudar("valorMin", event.target.value)}
            />
            <Input
              type="number"
              min="0"
              step="1"
              placeholder="máx."
              className="h-9"
              value={filtros.valorMax}
              onChange={(event) => mudar("valorMax", event.target.value)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}