const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const BRL_COMPACT = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const brl = (value) => BRL.format(Number(value) || 0);
export const brlCompact = (value) => BRL_COMPACT.format(Number(value) || 0);

const TZ = "America/Sao_Paulo";

export const hora = (date) =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(
    new Date(date)
  );

export const dataCurta = (date) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: TZ }).format(
    new Date(date)
  );

export const dataBR = (iso) => {
  if (!iso) return "—";
  const [ano, mes, dia] = String(iso).slice(0, 10).split("-");
  return dia && mes ? `${dia}/${mes}/${ano.slice(2)}` : "—";
};

export const dataLonga = (date) =>
  new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: TZ,
  }).format(new Date(date));

export const diaSemana = (date) =>
  new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: TZ }).format(new Date(date));

export const mesCurto = (date) =>
  new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: TZ }).format(new Date(date));

export const primeiroNome = (name) => (name || "").trim().split(" ")[0] || "";