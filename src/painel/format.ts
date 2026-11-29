const TZ = "America/Sao_Paulo";

export const brl = (v: unknown) =>
  Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dataHora = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";

export const hora = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

export const dataBR = (d: string | null | undefined) => {
  if (!d) return "";
  const [a, m, dia] = d.slice(0, 10).split("-");
  return `${dia}/${m}/${a}`;
};

/** Data de hoje (AAAA-MM-DD) no fuso de São Paulo. */
export const hojeISO = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });

/** Dia (AAAA-MM-DD) de um timestamp, no fuso de São Paulo. */
export const diaDe = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });

export const somarDias = (dia: string, n: number) => {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const diasEntre = (de: string, ate: string) =>
  Math.round((new Date(`${ate}T12:00:00Z`).getTime() - new Date(`${de}T12:00:00Z`).getTime()) / 86400000);

export const primeiroNome = (nome: string) => (nome || "").trim().split(/\s+/)[0] || "";

/** Converte ISO para o valor de um <input type="datetime-local"> no horário local. */
export const isoParaLocal = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const linkWhatsApp = (telefone: string | null | undefined, texto: string) => {
  let n = (telefone || "").replace(/\D/g, "");
  if (n && n.length <= 11) n = `55${n}`;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
};
