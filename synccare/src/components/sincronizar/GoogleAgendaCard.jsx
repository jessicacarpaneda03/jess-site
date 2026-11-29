import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { classificarEventos } from "@/lib/agendaGoogle";
import { dataCurta, hora } from "@/lib/format";
import { importarAtendimentos } from "@/lib/importar";
import { addMonths, dayKey, startOfMonth } from "@/lib/metrics";
import { asList } from "@/lib/queries";
import { listarEventosGoogle } from "@/lib/server-fns";

export default function GoogleAgendaCard({ pacientes, onImported }) {
  const [offset, setOffset] = useState("0");
  const [eventos, setEventos] = useState(null);
  const [selecionados, setSelecionados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  const totalPacientes = pacientes.length;

  const carregar = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const inicio = startOfMonth(addMonths(new Date(), Number(offset)));
      const fim = addMonths(inicio, 1);

      const [res, existentes] = await Promise.all([
        listarEventosGoogle({
          data: { inicio: inicio.toISOString(), fim: fim.toISOString() },
        }),
        base44.entities.Atendimento.filter(
          { data_hora: { $gte: inicio.toISOString(), $lt: fim.toISOString() } },
          { limit: 500 }
        ),
      ]);

      const registrados = asList(existentes);
      const porId = new Set(registrados.map((a) => a.google_event_id).filter(Boolean));
      const porHorario = new Set(
        registrados.map((a) => `${dayKey(a.data_hora)}|${hora(a.data_hora)}`)
      );

      const classificados = classificarEventos(res.eventos, pacientes).map((evento) => ({
        ...evento,
        importado:
          porId.has(evento.id) ||
          porHorario.has(`${dayKey(evento.inicio)}|${hora(evento.inicio)}`),
      }));

      setEventos(classificados);
      setSelecionados(
        classificados
          .filter((evento) => evento.provavel && !evento.importado)
          .map((evento) => evento.id)
      );
    } catch (err) {
      setEventos(null);
      setError(
        "Não consegui acessar sua Google Agenda. Confirme se a conexão está autorizada e tente de novo."
      );
    } finally {
      setLoading(false);
    }
  }, [offset, totalPacientes]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const alternar = (id) =>
    setSelecionados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const importar = async (escolhidos) => {
    if (!escolhidos.length) {
      toast.error("Selecione ao menos um evento.");
      return;
    }
    setImporting(true);
    try {
      const total = await importarAtendimentos(
        escolhidos.map((evento) => ({
          paciente_nome: evento.pacienteNome || evento.titulo,
          data_hora: evento.inicio,
          duracao_min: evento.duracaoMin,
          observacoes: evento.descricao,
          google_event_id: evento.id,
        })),
        pacientes,
        "Google Agenda"
      );
      toast.success(`${total} atendimento(s) sincronizado(s) da Google Agenda.`);
      await carregar();
      onImported?.();
    } catch (err) {
      toast.error(err?.message || "Não foi possível importar.");
    } finally {
      setImporting(false);
    }
  };

  const disponiveis = (eventos || []).filter((evento) => !evento.importado);
  const escolhidos = disponiveis.filter((evento) => selecionados.includes(evento.id));
  const automaticos = disponiveis.filter((evento) => evento.provavel);
  const jaImportados = (eventos || []).filter((evento) => evento.importado).length;

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-secondary">
          <CalendarCheck className="h-5 w-5 text-primary" strokeWidth={1.6} />
        </span>
        <div>
          <h2 className="font-display text-lg">Google Agenda</h2>
          <p className="text-xs text-muted-foreground">
            Conectada · os eventos do mês são lidos automaticamente e os que parecem consulta já vêm
            marcados para virar atendimento.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Select value={offset} onValueChange={setOffset}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Este mês</SelectItem>
            <SelectItem value="1">Próximo mês</SelectItem>
            <SelectItem value="-1">Mês passado</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={carregar} disabled={loading}>
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" strokeWidth={1.7} />
          )}
          Atualizar
        </Button>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl bg-destructive/5 px-4 py-3 text-xs text-destructive">
          {error}
        </p>
      ) : null}

      {loading && !eventos ? (
        <p className="mt-5 flex items-center gap-2 rounded-2xl bg-secondary/60 px-4 py-6 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Lendo seus eventos da Google Agenda…
        </p>
      ) : null}

      {eventos ? (
        <div className="mt-5">
          {eventos.length ? (
            <>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-muted-foreground">
                  {eventos.length} eventos · {jaImportados} já são atendimentos
                </p>
                {automaticos.length ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 gap-1 text-[11px] text-accent"
                    onClick={() => importar(automaticos)}
                    disabled={importing}
                  >
                    <Sparkles className="h-3 w-3" strokeWidth={2} />
                    Sincronizar {automaticos.length} prováveis
                  </Button>
                ) : null}
              </div>

              <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
                {eventos.map((evento) => (
                  <label
                    key={evento.id}
                    className={
                      evento.importado
                        ? "flex items-center gap-3 rounded-xl px-2 py-2 opacity-60"
                        : "flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-secondary/60"
                    }
                  >
                    <Checkbox
                      checked={evento.importado || selecionados.includes(evento.id)}
                      disabled={evento.importado}
                      onCheckedChange={() => alternar(evento.id)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">{evento.titulo}</span>
                      <span className="block text-[11px] text-muted-foreground">
                        {dataCurta(evento.inicio)} · {hora(evento.inicio)}
                        {evento.pacienteNome ? ` · ${evento.pacienteNome}` : ""}
                      </span>
                    </span>
                    {evento.importado ? (
                      <span className="flex shrink-0 items-center gap-1 text-[10px] uppercase tracking-wide text-primary/80">
                        <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                        atendimento
                      </span>
                    ) : null}
                  </label>
                ))}
              </div>

              <Button
                className="mt-4 w-full"
                onClick={() => importar(escolhidos)}
                disabled={importing || !escolhidos.length}
              >
                {importing
                  ? "Sincronizando..."
                  : `Transformar ${escolhidos.length} evento(s) em atendimento`}
              </Button>
            </>
          ) : (
            <p className="rounded-2xl bg-secondary/60 px-4 py-6 text-center text-xs text-muted-foreground">
              Nenhum evento com horário neste mês.
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}