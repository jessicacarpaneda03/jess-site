import { createClientFromRequest } from "npm:@base44/sdk";

export const FUSO = "America/Sao_Paulo";

export const asList = (resultado: any) =>
  Array.isArray(resultado) ? resultado : resultado?.items || [];

export const primeiroNome = (nome = "") => nome.trim().split(/\s+/)[0] || "";

export const normaliza = (texto: unknown) =>
  String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim();

// Só a administradora (ou o workflow criado por ela) pode rodar estas rotinas.
export async function clienteAdmin(req: Request) {
  const base44 = createClientFromRequest(req);
  const usuario = await base44.auth.me().catch(() => null);
  if (!usuario || usuario.role !== "admin") {
    return { erro: Response.json({ error: "Forbidden" }, { status: 403 }), base44: null as any };
  }
  return { erro: null, base44: base44.asServiceRole };
}

export async function emailsAdmin(base44: any) {
  const usuarios = asList(await base44.entities.User.list());
  return [...new Set(usuarios.filter((u: any) => u.role === "admin" && u.email).map((u: any) => u.email))] as string[];
}

export async function lerCorpo(req: Request) {
  return await req.json().catch(() => ({}));
}
// Trava dos envios automáticos a pacientes (e-mail e WhatsApp).
// Fica desligada até a Dra. Jéssica aprovar os textos. Para ligar, crie o segredo ENVIOS_PACIENTES com o valor "ativo".
export const enviosPacientesAtivos = () =>
  String(Deno.env.get("ENVIOS_PACIENTES") || "").trim().toLowerCase() === "ativo";
