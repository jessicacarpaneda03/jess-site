import { FUSO, asList, clienteAdmin, emailsAdmin, normaliza, primeiroNome, enviosPacientesAtivos } from "../../shared/comum.ts";

const DIAS_LIMITE = 90;
const PRAZO_DIAS = 3;

const formatadorDia = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" });

const mensagemRevisao = (nome: string) =>
  `Oi, ${primeiroNome(nome)}! Aqui é a Dra. Jéssica. Faz um tempo desde a nossa última consulta e eu queria saber como você está. Se for o momento de marcar o retorno ou rever o tratamento, é só responder este e-mail.`;

// Pacientes sem atendimento nos últimos 90 dias recebem o e-mail de revisão.
export default async function (req: Request) {
  const { erro, base44 } = await clienteAdmin(req);
  if (erro) return erro;
  if (!enviosPacientesAtivos()) return Response.json({ pausado: true, total: 0, enviados: 0, nao_entregues: 0 });

  const agora = Date.now();
  const limite = agora - DIAS_LIMITE * 86400000;

  const pacientes = asList(await base44.entities.Paciente.filter({ ativo: { $ne: false } }, { limit: 500 }));
  const atendimentos = asList(await base44.entities.Atendimento.list({ sort: "-data_hora", limit: 1000 }));
  const revisoes = asList(await base44.entities.Revisao.list({ sort: "-created_date", limit: 500 }));

  const ultimo = new Map<string, number>();
  atendimentos.forEach((a: any) => {
    const quando = new Date(a.data_hora).getTime();
    if (!quando) return;
    [a.paciente_id, a.paciente_nome ? `nome:${normaliza(a.paciente_nome)}` : null]
      .filter(Boolean)
      .forEach((chave: string) => {
        const atual = ultimo.get(chave);
        if (!atual || quando > atual) ultimo.set(chave, quando);
      });
  });

  const jaRevisado = new Set<string>();
  revisoes.forEach((r: any) => {
    const criada = new Date(r.created_date || r.enviado_em || 0).getTime();
    const aberta = ["Enviado", "Contato telefônico"].includes(r.status);
    if (!aberta && criada < limite) return;
    if (r.paciente_id) jaRevisado.add(r.paciente_id);
    if (r.paciente_nome) jaRevisado.add(`nome:${normaliza(r.paciente_nome)}`);
  });

  const registros: any[] = [];
  let naoEntregues = 0;

  for (const paciente of pacientes) {
    if (!paciente.email) continue;
    const chaveNome = `nome:${normaliza(paciente.nome)}`;
    if (jaRevisado.has(paciente.id) || jaRevisado.has(chaveNome)) continue;
    const quando = ultimo.get(paciente.id) || ultimo.get(chaveNome);
    if (!quando || quando > limite) continue;

    const mensagem = mensagemRevisao(paciente.nome);
    let envio = "Enviado";
    try {
      const resposta = await base44.integrations.Core.SendEmail({
        to: paciente.email,
        template_name: "RevisaoAtendimento",
        variables: { primeiro_nome: primeiroNome(paciente.nome), mensagem },
        category: "marketing",
      });
      if (resposta?.success === false) {
        envio = `Não entregue: ${resposta.reason || resposta.message || "recusado"}`;
        naoEntregues += 1;
      }
    } catch (e) {
      envio = `Não entregue: ${(e as Error)?.message || "erro no envio"}`;
      naoEntregues += 1;
    }

    registros.push({
      paciente_id: paciente.id,
      paciente_nome: paciente.nome,
      email: paciente.email,
      telefone: paciente.telefone || "",
      ultimo_atendimento: formatadorDia.format(new Date(quando)),
      dias_sem_atendimento: Math.floor((agora - quando) / 86400000),
      enviado_em: new Date(agora).toISOString(),
      prazo_resposta: new Date(agora + PRAZO_DIAS * 86400000).toISOString(),
      mensagem,
      status: "Enviado",
      envio_status: envio,
    });
  }

  if (registros.length) await base44.entities.Revisao.bulkCreate(registros);

  const [emailAdmin = ""] = await emailsAdmin(base44);
  return Response.json({
    total: registros.length,
    enviados: registros.length - naoEntregues,
    nao_entregues: naoEntregues,
    email_admin: emailAdmin,
  });
}