import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dataCurta, hora } from "@/lib/format";
import { importarAtendimentos } from "@/lib/importar";
import { extrairAgenda } from "@/lib/server-fns";

const toISO = (data, horaTexto) => {
  if (!data) return null;
  let iso = String(data).trim();
  const br = iso.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (br) iso = `${br[3]}-${br[2]}-${br[1]}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const match = horaTexto ? String(horaTexto).match(/^(\d{1,2}):(\d{2})/) : null;
  const horario = match ? `${match[1].padStart(2, "0")}:${match[2]}` : "09:00";
  return new Date(`${iso}T${horario}:00-03:00`).toISOString();
};

export default function DoctoraliaCard({ pacientes, onImported }) {
  const [file, setFile] = useState(null);
  const [linhas, setLinhas] = useState(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  const lerArquivo = async () => {
    if (!file) {
      toast.error("Escolha o arquivo exportado do Doctoralia.");
      return;
    }
    setLoading(true);
    setError("");
    setLinhas(null);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      const res = await extrairAgenda({ data: { file_url: file_uri } });
      const normalizadas = (res.atendimentos || [])
        .map((item) => ({
          paciente_nome: (item.paciente || item.paciente_nome || "").trim(),
          data_hora: toISO(item.data, item.hora),
          valor: item.valor,
          observacoes: item.observacoes || "",
        }))
        .filter((item) => item.paciente_nome && item.data_hora);
      setLinhas(normalizadas);
      if (!normalizadas.length) setError("Não encontrei atendimentos no arquivo enviado.");
    } catch (err) {
      setError(err?.message || "Não foi possível ler o arquivo.");
    } finally {
      setLoading(false);
    }
  };

  const importar = async () => {
    setImporting(true);
    try {
      const total = await importarAtendimentos(linhas, pacientes, "Doctoralia");
      toast.success(`${total} atendimento(s) importado(s) do Doctoralia.`);
      setLinhas(null);
      setFile(null);
      onImported?.();
    } catch (err) {
      toast.error(err?.message || "Não foi possível importar.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-secondary">
          <FileSpreadsheet className="h-5 w-5 text-primary" strokeWidth={1.6} />
        </span>
        <div>
          <h2 className="font-display text-lg">Doctoralia</h2>
          <p className="text-xs text-muted-foreground">
            Envie a agenda exportada (CSV, Excel ou PDF) e o painel organiza os atendimentos.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <Input
          type="file"
          accept=".csv,.xlsx,.xls,.pdf"
          onChange={(event) => {
            setFile(event.target.files?.[0] || null);
            setLinhas(null);
            setError("");
          }}
          className="cursor-pointer text-xs file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs"
        />
        <p className="text-[11px] text-muted-foreground">
          O arquivo fica guardado com acesso restrito (stored privately).
        </p>
        <Button variant="outline" onClick={lerArquivo} disabled={loading} className="w-full">
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" strokeWidth={1.7} />
          )}
          Ler arquivo
        </Button>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl bg-destructive/5 px-4 py-3 text-xs text-destructive">{error}</p>
      ) : null}

      {linhas?.length ? (
        <div className="mt-5">
          <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
            {linhas.map((linha, index) => (
              <div
                key={`${linha.paciente_nome}-${index}`}
                className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm odd:bg-secondary/40"
              >
                <span className="min-w-0">
                  <span className="block truncate">{linha.paciente_nome}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {dataCurta(linha.data_hora)} · {hora(linha.data_hora)}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {linha.valor ? `R$ ${Number(linha.valor).toFixed(2)}` : "sem valor"}
                </span>
              </div>
            ))}
          </div>
          <Button className="mt-4 w-full" onClick={importar} disabled={importing}>
            {importing ? "Importando..." : `Importar ${linhas.length} atendimento(s)`}
          </Button>
        </div>
      ) : null}
    </section>
  );
}