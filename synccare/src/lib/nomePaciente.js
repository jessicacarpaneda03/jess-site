const MARCAS = [
  /\bprimeiras?\s+consultas?\b/gi,
  /\bconsultas?\s+inicia(?:l|is)\b/gi,
  /\b1\s*[ªa]?\s*consultas?\b/gi,
  /\bconfirma[cç][aã]o\s+pendente\b/gi,
];

export const normalizaNome = (texto) =>
  String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim();

// "Primeira consulta — Fulana — confirmação pendente" vira "Fulana".
export function nomeDoPaciente(titulo) {
  let nome = String(titulo || "");
  MARCAS.forEach((marca) => {
    nome = nome.replace(marca, " ");
  });
  nome = nome.replace(/\b(online|presencial)\b/gi, " ");
  nome = nome.replace(/[·|—–]/g, " ");
  nome = nome.replace(/\s{2,}/g, " ").trim();
  while (nome.startsWith("-") || nome.startsWith(":")) nome = nome.slice(1);
  while (nome.endsWith("-") || nome.endsWith(":")) nome = nome.slice(0, -1);
  return nome.trim();
}

// Descarta linhas de planilha que não são nomes ("0", "9730", "Total").
export const nomeValido = (nome) => (String(nome || "").match(/\p{L}/gu) || []).length >= 4;