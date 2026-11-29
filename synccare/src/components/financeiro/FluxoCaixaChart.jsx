import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { brl, brlCompact } from "@/lib/format";

// Barras de entradas x saídas por mês, com a linha do saldo.
export default function FluxoCaixaChart({ dados }) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Fluxo de caixa · últimos 6 meses</p>
      {!dados ? (
        <Skeleton className="mt-4 h-64 rounded-2xl" />
      ) : (
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={dados} margin={{ left: 0, right: 8 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
              <XAxis dataKey="mes" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tickFormatter={brlCompact} tick={{ fontSize: 10 }} width={56} stroke="hsl(var(--muted-foreground))" />
              <Tooltip formatter={(v) => brl(v)} cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="entradas" name="Entradas" fill="hsl(var(--chart-1))" radius={[6, 6, 0, 0]} />
              <Bar dataKey="saidas" name="Saídas" fill="hsl(var(--chart-2))" radius={[6, 6, 0, 0]} />
              <Line dataKey="saldo" name="Saldo" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}