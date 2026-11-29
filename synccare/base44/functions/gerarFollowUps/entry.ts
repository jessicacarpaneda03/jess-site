import { FUSO, asList, clienteAdmin, emailsAdmin, primeiroNome } from "../../shared/comum.ts";

const MARCOS = [1, 3, 7, 14, 30];

const MENSAGENS: Record<number, (nome: string) => string> = {
  1: (nome) =>
    `Oi, ${nome}! Aqui é a Dra. Jéssica. Passando para saber como você está depois da nossa consulta de ontem. Se surgir alguma dúvida sobre o que combinamos, pode me escrever por aqui.`,
  3: (nome) =>
    `Oi, ${nome}! Aqui é a Dra. Jéssica. Como estão esses primeiros dias depois da consulta? Se tiver qualquer dúvida sobre o plano que combinamos, me conta por aqui.`,
  7: (nome) =>
    `Oi, ${nome}! Aqui é a Dra. Jéssica. Já faz uma semana da nossa consulta. Como você está se sentindo? Se notar algo diferente ou tiver alguma dúvida, me escreve.`,
  14: (nome) =>
    `Oi, ${nome}! Aqui é a Dra. Jéssica. Já são duas semanas desde a nossa consulta. Como você está? Me conta como andam o sono e a rotina.`,
  30: (nome) =>
    `Oi, ${nome}! Aqui é a Dra. Jéssica. Faz um mês da nossa última consulta e queria saber como você está. Se estiver perto do seu retorno, me avisa que combinamos um horário.`,
};

const formatadorDia = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" });
const diaSP = (deslocamento = 0) => formatadorDia.format(new Date(Date.now() + deslocamento * 86400000));
const diaDoRegistro = (valor: string) => (valor ? formatadorDia.format(new Date(valor)) : "");

// Prepara as mensagens de follow-up D1, D3, D7, D14 e D30 após sessões realizadas.
export default async function (req: Request) {
  const { erro, base44 } = await clienteAdmin(req);
  if (erro) return erro;

  const pacientes = asList(await base44.entities.Paciente.list({ limit: 500 }));
  const porId = new Map(pacientes.map((p: any) => [p.id, p]));
  const porNome = new Map(pacientes.map((p: any) => [(p.nome || "").toLowerCase(), p]));

  const criados: any[] = [];
  const porMarco: Record<string, number> = {};

  for (const marco of MARCOS) {
    const alvo = diaSP(-marco);
    porMarco[`D${marco}`] = 0;

    const janela = asList(
      await base44.entities.Atendimento.filter(
        {
          status: "Realizado",
          data_hora: { $gte: `${diaSP(-marco - 1)}T00:00:00.000Z`, $lt: `${diaSP(-marco + 2)}T00:00:00.000Z` },
        },
        { limit: 200 }
      )
    );

    const doDia = janela.filter((a: any) => diaDoRegistro(a.data_hora) === alvo);
    if (!doDia.length) continue;

    const existentes = asList(
      await base44.entities.FollowUp.filter({ marco: `D${marco}`, data_atendimento: alvo }, { limit: 200 })
    );
    const jaPreparados = new Set(existentes.map((f: any) => f.atendimento_id));

    for (const atendimento of doDia) {
      if (jaPreparados.has(atendimento.id)) continue;
      const paciente: any =
        porId.get(atendimento.paciente_id) || porNome.get((atendimento.paciente_nome || "").toLowerCase());

      criados.push({
        paciente_id: paciente?.id || atendimento.paciente_id || "",
        paciente_nome: atendimento.paciente_nome,
        telefone: paciente?.telefone || "",
        atendimento_id: atendimento.id,
        data_atendimento: alvo,
        marco: `D${marco}`,
        mensagem: MENSAGENS[marco](primeiroNome(atendimento.paciente_nome)),
        status: "Pendente",
      });
      porMarco[`D${marco}`] += 1;
    }
  }

  if (criados.length) await base44.entities.FollowUp.bulkCreate(criados);

  const [emailAdmin = ""] = await emailsAdmin(base44);
  return Response.json({ total: criados.length, por_marco: porMarco, email_admin: emailAdmin });
}