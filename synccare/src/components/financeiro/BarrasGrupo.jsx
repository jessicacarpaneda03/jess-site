import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl, brlCompact } from "@/lib/format";
import { cn } from "@/lib/utils";

// Barras de entradas x saídas por grupo; clicar numa barra filtra o painel.
export default function BarrasGrupo({ titulo, dados, selecionado, onSelect }) {
  const altura = Math.max(160, dados.length * 44);

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{titulo}</p>
        {selecionado && (
          <button type="button" onClick={() => onSelect(null)} className="text-xs text-accent hover:underline">
            Limpar
          </button>
        )}
      </div>
      {dados.length ? (
        <div className="mt-4" style={{ height: altura }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dados} layout="vertical" margin={{ left: 8, right: 8 }} barGap={2}>
              <CartesianGrid horizontal={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={brlCompact} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis type="category" dataKey="nome" width={110} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip formatter={(v) => brl(v)} cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="entradas" name="Entradas" fill="hsl(var(--chart-1))" radius={[0, 6, 6, 0]} className="cursor-pointer" onClick={(d) => onSelect(d.nome)} />
              <Bar dataKey="saidas" name="Saídas" fill="hsl(var(--chart-2))" radius={[0, 6, 6, 0]} className="cursor-pointer" onClick={(d) => onSelect(d.nome)} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className={cn("mt-6 text-center text-xs text-muted-foreground")}>Nenhum lançamento no período.</p>
      )}
    </div>
  );
}