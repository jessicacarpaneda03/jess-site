import { mesCurto } from "./format";

export const startOfMonth = (value) => {
  const d = new Date(value);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const endOfMonth = (value) => {
  const d = startOfMonth(value);
  d.setMonth(d.getMonth() + 1);
  return d;
};

export const addMonths = (value, amount) => {
  const d = new Date(value);
  d.setMonth(d.getMonth() + amount);
  return d;
};

export const addDays = (value, amount) => {
  const d = new Date(value);
  d.setDate(d.getDate() + amount);
  return d;
};

export const startOfWeek = (value) => {
  const d = new Date(value);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  d.setHours(0, 0, 0, 0);
  return d;
};

const DAY_KEY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const dayKey = (value) => DAY_KEY.format(new Date(value));

export const isRealizado = (a) => a.status === "Realizado";

export const soma = (list, pick) => list.reduce((total, item) => total + (Number(pick(item)) || 0), 0);

export function resumoMes(atendimentos, lancamentos) {
  const realizados = atendimentos.filter(isRealizado);
  const entradasSessoes = soma(
    realizados.filter((a) => a.pago),
    (a) => a.valor
  );
  const entradasAvulsas = soma(
    lancamentos.filter((l) => l.tipo === "Entrada" && l.efetivado !== false),
    (l) => l.valor
  );
  const aReceber = soma(
    realizados.filter((a) => !a.pago),
    (a) => a.valor
  );
  const despesas = soma(
    lancamentos.filter((l) => l.tipo === "Saída" && l.efetivado !== false),
    (l) => l.valor
  );
  const recebido = entradasSessoes + entradasAvulsas;

  return {
    recebido,
    aReceber,
    despesas,
    saldo: recebido - despesas,
    sessoes: realizados.length,
    faltas: atendimentos.filter((a) => a.status === "Faltou").length,
    notasPendentes: realizados.filter((a) => !a.nota_emitida).length,
  };
}

export function serieMensal(atendimentos, lancamentos, meses = 6, reference = new Date()) {
  return Array.from({ length: meses }, (_, index) => {
    const start = addMonths(startOfMonth(reference), index - (meses - 1));
    const end = addMonths(start, 1);
    const dentro = (iso) => {
      const t = new Date(iso).getTime();
      return t >= start.getTime() && t < end.getTime();
    };
    const at = atendimentos.filter((a) => dentro(a.data_hora) && isRealizado(a) && a.pago);
    const lc = lancamentos.filter((l) => dentro(l.data) && l.efetivado !== false);
    const label = mesCurto(start).replace(".", "");

    return {
      mes: label.charAt(0).toUpperCase() + label.slice(1),
      entradas:
        soma(at, (a) => a.valor) +
        soma(
          lc.filter((l) => l.tipo === "Entrada"),
          (l) => l.valor
        ),
      saidas: soma(
        lc.filter((l) => l.tipo === "Saída"),
        (l) => l.valor
      ),
    };
  });
}