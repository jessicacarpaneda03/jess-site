import { asList, clienteAdmin } from "../../shared/comum.ts";

// E-mails de revisão sem resposta há 3 dias viram tarefa de contato telefônico.
export default async function (req: Request) {
  const { erro, base44 } = await clienteAdmin(req);
  if (erro) return erro;

  const agora = new Date();
  const pendentes = asList(await base44.entities.Revisao.filter({ status: "Enviado" }, { limit: 500 }));
  const vencidas = pendentes.filter((r: any) => r.prazo_resposta && new Date(r.prazo_resposta) <= agora);

  if (vencidas.length) {
    await base44.entities.Revisao.bulkUpdate(
      vencidas.map((r: any) => ({ id: r.id, status: "Contato telefônico", tarefa_criada_em: agora.toISOString() }))
    );
  }

  return Response.json({ tarefas: vencidas.length, nomes: vencidas.map((r: any) => r.paciente_nome) });
}