import { asList, clienteAdmin, emailsAdmin } from "../../shared/comum.ts";

const em = (valor: string) => new Date(valor || 0).getTime();

// Números da semana para o relatório de revisões sem resposta.
export default async function (req: Request) {
  const { erro, base44 } = await clienteAdmin(req);
  if (erro) return erro;

  const desde = Date.now() - 7 * 86400000;
  const revisoes = asList(await base44.entities.Revisao.list({ sort: "-created_date", limit: 500 }));

  const enviados = revisoes.filter((r: any) => em(r.enviado_em || r.created_date) >= desde).length;
  const semResposta = revisoes.filter(
    (r: any) => r.status === "Contato telefônico" && em(r.tarefa_criada_em || r.updated_date) >= desde
  );
  const respondidos = revisoes.filter((r: any) => r.status === "Respondido" && em(r.updated_date) >= desde).length;
  const pendentes = revisoes.filter((r: any) => r.status === "Enviado").length;

  const [emailAdmin = ""] = await emailsAdmin(base44);

  return Response.json({
    enviados,
    sem_resposta: semResposta.length,
    respondidos,
    pendentes,
    lista: semResposta.slice(0, 8).map((r: any) => r.paciente_nome).join(", ") || "Nenhum",
    email_admin: emailAdmin,
  });
}