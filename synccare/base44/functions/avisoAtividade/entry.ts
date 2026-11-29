import { clienteAdmin, emailsAdmin, lerCorpo } from "../../shared/comum.ts";

const corta = (valor: unknown, limite: number) => String(valor ?? "").slice(0, limite);

// Avisa a administradora por e-mail sobre novo paciente ou novo atendimento.
export default async function (req: Request) {
  const { erro, base44 } = await clienteAdmin(req);
  if (erro) return erro;

  const corpo = await lerCorpo(req);
  const tipo = corpo.tipo === "paciente" ? "paciente" : "atendimento";
  const nome = corta(corpo.nome, 160) || "Paciente";

  const tipoLabel = tipo === "paciente" ? "Novo paciente cadastrado" : "Novo atendimento na agenda";
  const enviados: string[] = [];

  for (const email of await emailsAdmin(base44)) {
    await base44.integrations.Core.SendEmail({
      to: email,
      template_name: "AvisoSyncCare",
      variables: {
        tipo_label: tipoLabel,
        nome,
        quando: corta(corpo.quando, 80),
        detalhe: corta(corpo.detalhe, 400),
      },
      category: "transactional",
    });
    enviados.push(email);
  }

  return Response.json({ enviados });
}