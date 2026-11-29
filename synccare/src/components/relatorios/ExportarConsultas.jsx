import { FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brl } from "@/lib/format";
import { exportarConsultasExcel, exportarConsultasPdf } from "@/lib/exportar";

export default function ExportarConsultas({ consultas, periodo }) {
  const total = consultas.reduce((soma, consulta) => soma + (Number(consulta.valor) || 0), 0);
  const vazio = !consultas.length;

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border/70 bg-card p-5">
      <div>
        <h2 className="font-display text-lg">Relatório de consultas realizadas</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {vazio
            ? "Nenhuma consulta no período selecionado."
            : `${consultas.length} consultas · ${brl(total)} · ${periodo}`}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={vazio}
          onClick={() => exportarConsultasPdf(consultas, { periodo })}
        >
          <FileText className="mr-2 h-3.5 w-3.5" strokeWidth={1.7} />
          PDF
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={vazio}
          onClick={() => exportarConsultasExcel(consultas, { periodo })}
        >
          <FileSpreadsheet className="mr-2 h-3.5 w-3.5" strokeWidth={1.7} />
          Excel
        </Button>
      </div>
    </section>
  );
}