import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

const CORES = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

// Pizza de valores por grupo ({nome, valor}); clicar numa fatia filtra o painel.
export default function PizzaFinanceiro({ titulo, dados, selecionado, onSelect }) {
  const itens = dados.filter((d) => d.valor > 0);
  const total = itens.reduce((s, d) => s + d.valor, 0);

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{titulo}</p>
      {itens.length ? (
        <>
          <div className="mt-2 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={itens} dataKey="valor" nameKey="nome" innerRadius="55%" outerRadius="90%" paddingAngle={2} onClick={(d) => onSelect(selecionado === d.nome ? null : d.nome)} className="cursor-pointer">
                  {itens.map((d, i) => (
                    <Cell key={d.nome} fill={CORES[i % CORES.length]} opacity={selecionado && selecionado !== d.nome ? 0.35 : 1} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => brl(v)} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs">
            {itens.map((d, i) => (
              <li key={d.nome} className={cn("flex items-center gap-2", selecionado && selecionado !== d.nome && "opacity-50")}>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: CORES[i % CORES.length] }} />
                <span className="flex-1 truncate">{d.nome}</span>
                <span className="tabular-nums text-muted-foreground">{Math.round((d.valor / total) * 100)}%</span>
                <span className="tabular-nums">{brl(d.valor)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-6 text-center text-xs text-muted-foreground">Nenhum valor no período.</p>
      )}
    </div>
  );
}