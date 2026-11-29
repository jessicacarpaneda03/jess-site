import { base44 } from "@/api/base44Client";

export const TIPOS = ["Post", "Carrossel", "Reels", "Stories", "Legenda", "Campanha", "Roteiro", "Outro"];
export const CANAIS = ["Instagram", "WhatsApp", "E-mail", "Site", "Outro"];
export const STATUS = ["Ideia", "Rascunho", "Aprovado", "Agendado", "Publicado"];
export const ORIGENS = ["Claude", "ChatGPT", "Codex", "Notion", "Manual"];

export const textoCompleto = (item) =>
  [item.conteudo, item.legenda, item.hashtags].filter(Boolean).join("\n\n");

// Copia o texto, abre o Instagram e marca o material como publicado hoje.
export async function publicarMaterial(item) {
  await navigator.clipboard.writeText(textoCompleto(item)).catch(() => {});
  if (item.canal === "Instagram") window.open("https://www.instagram.com/", "_blank", "noopener");
  const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  return base44.entities.ConteudoMarketing.update(item.id, { status: "Publicado", data_publicacao: hoje });
}