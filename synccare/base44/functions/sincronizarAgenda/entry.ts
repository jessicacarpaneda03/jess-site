import { FUSO, asList, clienteAdmin, normaliza } from "../../shared/comum.ts";

const MARCAS = [
  /\bprimeiras?\s+consultas?\b/gi,
  /\bconsultas?\s+inicia(?:l|is)\b/gi,
  /\b1\s*[ªa]?\s*consultas?\b/gi,
  /\bconfirma[cç][aã]o\s+pendente\b/gi,
];

// "Primeira consulta — Fulana — confirmação pendente" vira "Fulana".
function nomeDoPaciente(titulo: string) {
  let nome = String(titulo || "");
  MARCAS.forEach((marca) => (nome = nome.replace(marca, " ")));
  nome = nome.replace(/\b(online|presencial)\b/gi, " ").replace(/[·|—–]/g, " ").replace(/\s{2,}/g, " ").trim();
  while (nome.startsWith("-") || nome.startsWith(":")) nome = nome.slice(1);
  while (nome.endsWith("-") || nome.endsWith(":")) nome = nome.slice(0, -1);
  return nome.trim();
}

const nomeValido = (nome: string) => (String(nome || "").match(/\p{L}/gu) || []).length >= 4;

const formatador = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const diaHora = (valor: string) => (valor ? formatador.format(new Date(valor)) : "");

// Lê a Google Agenda conectada e transforma os eventos que parecem sessão em atendimentos.
export default async function (req: Request) {
  const { erro, base44 } = await clienteAdmin(req);
  if (erro) return erro;

  const { accessToken } = await base44.connectors.getConnection("googlecalendar");

  const inicio = new Date(Date.now() - 7 * 86400000).toISOString();
  const fim = new Date(Date.now() + 45 * 86400000).toISOString();
  const params = new URLSearchParams({
    timeMin: inicio,
    timeMax: fim,
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "250",
    showDeleted: "true",
  });

  const resposta = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!resposta.ok) return Response.json({ status: "api_error", codigo: resposta.status });

  const json = await resposta.json();

  // Eventos cancelados ou apagados na agenda: marca o atendimento ligado como Cancelado.
  const idsCancelados = (json.items || [])
    .filter((evento: any) => evento.status === "cancelled" || normaliza(evento.summary).includes("cancelad"))
    .map((evento: any) => evento.id);
  const paraCancelar = idsCancelados.length
    ? asList(
        await base44.entities.Atendimento.filter(
          { google_event_id: { $in: idsCancelados }, status: { $in: ["Agendado", "Confirmado"] } },
          { limit: 500 }
        )
      )
    : [];
  if (paraCancelar.length) {
    await base44.entities.Atendimento.bulkUpdate(paraCancelar.map((a: any) => ({ id: a.id, status: "Cancelado" })));
  }

  const eventos = (json.items || [])
    .filter((evento: any) => evento.start?.dateTime && evento.status !== "cancelled")
    .filter((evento: any) => !normaliza(evento.summary).includes("cancelad"))
    .map((evento: any) => ({
      id: evento.id,
      titulo: evento.summary || "Compromisso",
      inicio: evento.start.dateTime,
      fim: evento.end?.dateTime || evento.start.dateTime,
      descricao: evento.description || "",
    }));

  const pacientes = asList(await base44.entities.Paciente.list({ limit: 500 }));
  const existentes = asList(
    await base44.entities.Atendimento.filter({ data_hora: { $gte: inicio, $lt: fim } }, { limit: 500 })
  );

  const duracaoDe = (evento: any) =>
    Math.max(15, Math.round((new Date(evento.fim).getTime() - new Date(evento.inicio).getTime()) / 60000) || 50);

  // Eventos editados na agenda: atualiza data, horário e duração do atendimento já ligado a eles.
  const vinculados = eventos.length
    ? asList(
        await base44.entities.Atendimento.filter(
          { google_event_id: { $in: eventos.map((e: any) => e.id) } },
          { limit: 500 }
        )
      )
    : [];
  const porEvento = new Map(vinculados.map((a: any) => [a.google_event_id, a]));
  const atualizados: any[] = [];
  for (const evento of eventos) {
    const atual: any = porEvento.get(evento.id);
    if (!atual) continue;
    const duracao = duracaoDe(evento);
    const mudouHorario = new Date(atual.data_hora).getTime() !== new Date(evento.inicio).getTime();
    if (mudouHorario || atual.duracao_min !== duracao) {
      atualizados.push({ id: atual.id, data_hora: evento.inicio, duracao_min: duracao });
    }
  }
  if (atualizados.length) await base44.entities.Atendimento.bulkUpdate(atualizados);

  const idsExistentes = new Set([...existentes, ...vinculados].map((a: any) => a.google_event_id).filter(Boolean));
  const horariosExistentes = new Set(existentes.map((a: any) => diaHora(a.data_hora)));
  const criados: any[] = [];

  for (const evento of eventos) {
    if (idsExistentes.has(evento.id) || horariosExistentes.has(diaHora(evento.inicio))) continue;

    const titulo = normaliza(evento.titulo);
    let paciente: any = pacientes.find((p: any) => {
      const nome = normaliza(p.nome);
      if (nome.length < 4) return false;
      if (titulo.includes(nome)) return true;
      const primeiro = nome.split(" ")[0];
      return primeiro.length >= 4 && titulo.includes(primeiro);
    });

    // Primeira consulta de quem ainda não tem ficha: o sistema cadastra o paciente.
    if (!paciente && titulo.includes("primeira consulta")) {
      const nome = nomeDoPaciente(evento.titulo);
      if (nomeValido(nome)) {
        paciente = await base44.entities.Paciente.create({
          nome,
          frequencia: "Avulsa",
          ativo: true,
          observacoes: "Cadastro criado automaticamente a partir da Google Agenda.",
        });
        pacientes.push(paciente);
      }
    }

    if (!paciente) continue;

    const duracao = duracaoDe(evento);

    criados.push({
      paciente_id: paciente.id || "",
      paciente_nome: paciente.nome || evento.titulo,
      data_hora: evento.inicio,
      duracao_min: duracao,
      modalidade: "Online",
      status: "Agendado",
      valor: Number(paciente.valor_sessao) || 0,
      pago: false,
      nota_emitida: false,
      origem: "Google Agenda",
      google_event_id: evento.id,
      observacoes: evento.descricao || "",
    });

    idsExistentes.add(evento.id);
    horariosExistentes.add(diaHora(evento.inicio));
  }

  if (criados.length) await base44.entities.Atendimento.bulkCreate(criados);

  return Response.json({ status: "ok", eventos: eventos.length, criados: criados.length, atualizados: atualizados.length, cancelados: paraCancelar.length });
}