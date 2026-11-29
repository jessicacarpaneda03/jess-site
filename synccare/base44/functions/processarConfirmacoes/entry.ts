import { FUSO, asList, clienteAdmin, normaliza, primeiroNome, enviosPacientesAtivos } from "../../shared/comum.ts";

const APP_URL = "https://magic-sync-care-flow.base44.app";
const JANELA_MS = 24 * 3600 * 1000;
const ESPERA_MS = 4 * 3600 * 1000;
const LIMITE_ENVIOS = 30;

const formatarData = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, weekday: "long", day: "2-digit", month: "long" }).format(new Date(iso));

const formatarHora = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const soDigitos = (valor: unknown) => String(valor || "").replace(/\D/g, "");

const preencher = (conteudo: string, dados: Record<string, string>) =>
  String(conteudo || "").replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (_, chave) => dados[chave.toLowerCase()] ?? "");

// Modelo de mensagem do tipo "Mensagem" cujo título fala em confirmação.
async function modeloConfirmacao(base44: any) {
  const modelos = asList(await base44.entities.Modelo.filter({ tipo: "Mensagem" }, { limit: 100 }));
  return modelos.find((m: any) => normaliza(m.titulo).includes("confirma")) || null;
}

// Conversas de WhatsApp já abertas com a secretaria, indexadas pelos 8 últimos dígitos do telefone.
async function conversasPorTelefone(base44: any) {
  const lista = asList(await base44.agents.listConversations({ agent_name: "secretaria" }).catch(() => []));
  const mapa = new Map<string, any>();
  for (const conversa of lista) {
    const dados = conversa.metadata || {};
    const fone = soDigitos(dados.telefone || dados.phone || dados.whatsapp);
    if (fone.length >= 8) mapa.set(fone.slice(-8), conversa);
  }
  return mapa;
}

// Pede confirmação 24h antes (WhatsApp + e-mail) e cria alerta quando o paciente não confirma em 4h.
export default async function (req: Request) {
  const { erro, base44 } = await clienteAdmin(req);
  if (erro) return erro;
  if (!enviosPacientesAtivos()) return Response.json({ pausado: true, enviadas: 0, alertas: 0, sem_email: 0, falhas: 0 });

  const agora = new Date();
  const agoraISO = agora.toISOString();

  const pacientes = asList(await base44.entities.Paciente.list({ limit: 500 }));
  const porId = new Map(pacientes.map((p: any) => [p.id, p]));
  const porNome = new Map(pacientes.map((p: any) => [(p.nome || "").toLowerCase(), p]));

  const candidatos = asList(
    await base44.entities.Atendimento.filter(
      { status: "Agendado", data_hora: { $gte: agoraISO, $lte: new Date(agora.getTime() + JANELA_MS).toISOString() } },
      { sort: "data_hora", limit: 200 }
    )
  );

  const pendentes = candidatos.filter((a: any) => !a.confirmacao_enviada_em);
  const modelo = pendentes.length ? await modeloConfirmacao(base44) : null;
  const conversas = modelo ? await conversasPorTelefone(base44) : new Map();

  let enviadas = 0;
  let whatsapp = 0;
  let semEmail = 0;
  let falhas = 0;
  let detalhe = "";

  for (const atendimento of pendentes) {
    if (enviadas + whatsapp + semEmail >= LIMITE_ENVIOS) break;

    const paciente: any =
      porId.get(atendimento.paciente_id) || porNome.get((atendimento.paciente_nome || "").toLowerCase());
    const email = (paciente?.email || "").trim();
    const token = crypto.randomUUID().replace(/-/g, "");
    const link = `${APP_URL}/api/confirmacao/${token}`;

    let viaWhatsApp = false;
    const conversa = conversas.get(soDigitos(paciente?.telefone).slice(-8));
    if (modelo && conversa) {
      const texto = preencher(modelo.conteudo, {
        paciente: atendimento.paciente_nome || "",
        primeiro_nome: primeiroNome(atendimento.paciente_nome),
        data: formatarData(atendimento.data_hora),
        hora: formatarHora(atendimento.data_hora),
        tipo: atendimento.tipo_consulta || "",
        modalidade: atendimento.modalidade || "",
        telefone: paciente?.telefone || "",
        email,
        link_confirmacao: link,
      });
      try {
        await base44.agents.addMessage(conversa, { role: "assistant", content: texto });
        viaWhatsApp = true;
        whatsapp += 1;
      } catch (e) {
        detalhe = String((e as Error)?.message || e).slice(0, 200);
      }
    }

    if (!email && viaWhatsApp) {
      await base44.entities.Atendimento.update(atendimento.id, {
        confirmacao_token: token,
        confirmacao_enviada_em: agoraISO,
      });
      continue;
    }

    if (!email) {
      await base44.entities.Atendimento.update(atendimento.id, {
        confirmacao_token: token,
        confirmacao_enviada_em: agoraISO,
        alerta_confirmacao: true,
        alerta_confirmacao_em: agoraISO,
      });
      semEmail += 1;
      continue;
    }

    let resultado: any;
    try {
      resultado = await base44.integrations.Core.SendEmail({
        to: email,
        template_name: "ConfirmacaoAtendimento",
        variables: {
          primeiro_nome: primeiroNome(atendimento.paciente_nome),
          data: formatarData(atendimento.data_hora),
          hora: formatarHora(atendimento.data_hora),
          link_confirmacao: link,
        },
        category: "transactional",
      });
    } catch (e) {
      detalhe = String((e as Error)?.message || e).slice(0, 200);
    }

    if (!resultado || resultado.success === false) {
      if (!viaWhatsApp) {
        falhas += 1;
        continue;
      }
    } else {
      enviadas += 1;
    }

    await base44.entities.Atendimento.update(atendimento.id, {
      confirmacao_token: token,
      confirmacao_enviada_em: agoraISO,
    });
  }

  const semResposta = asList(
    await base44.entities.Atendimento.filter(
      {
        status: "Agendado",
        alerta_confirmacao: { $ne: true },
        data_hora: { $gte: agoraISO },
        confirmacao_enviada_em: { $lte: new Date(agora.getTime() - ESPERA_MS).toISOString() },
      },
      { limit: 200 }
    )
  );

  if (semResposta.length) {
    await base44.entities.Atendimento.bulkUpdate(
      semResposta.map((a: any) => ({ id: a.id, alerta_confirmacao: true, alerta_confirmacao_em: agoraISO }))
    );
  }

  return Response.json({ enviadas, whatsapp, alertas: semResposta.length, sem_email: semEmail, falhas, detalhe });
}