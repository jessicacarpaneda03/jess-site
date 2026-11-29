import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const FUSO = "America/Sao_Paulo";
const DIAS_LIMITE = 90;
const PRAZO_DIAS = 3;

const formatadorDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

const normaliza = (texto) =>
  (texto || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim();

const primeiroNome = (nome = "") => nome.trim().split(/\s+/)[0] || "";

const mensagemRevisao = (nome) =>
  `Oi, ${primeiroNome(nome)}! Aqui é a Dra. Jéssica. Faz um tempo desde a nossa última consulta e eu queria saber como você está. Se for o momento de marcar o retorno ou rever o tratamento, é só responder este e-mail.`;

// Pacientes sem atendimento nos últimos 90 dias recebem o e-mail de revisão.
export const Route = createFileRoute("/api/revisoes/gerar")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const base44 = context.getBase44().asServiceRole;
        if (String(globalThis.process?.env?.ENVIOS_PACIENTES || "").trim().toLowerCase() !== "ativo") {
          return Response.json({ pausado: true });
        }
        const agora = Date.now();
        const limite = agora - DIAS_LIMITE * 86400000;

        const pacientes = asList(
          await base44.entities.Paciente.filter({ ativo: { $ne: false } }, { limit: 500 })
        );
        const atendimentos = asList(
          await base44.entities.Atendimento.list({ sort: "-data_hora", limit: 1000 })
        );
        const revisoes = asList(
          await base44.entities.Revisao.list({ sort: "-created_date", limit: 500 })
        );

        const ultimo = new Map();
        atendimentos.forEach((a) => {
          const quando = new Date(a.data_hora).getTime();
          if (!quando) return;
          const chaves = [a.paciente_id, a.paciente_nome ? `nome:${normaliza(a.paciente_nome)}` : null];
          chaves.filter(Boolean).forEach((chave) => {
            const atual = ultimo.get(chave);
            if (!atual || quando > atual) ultimo.set(chave, quando);
          });
        });

        const jaRevisado = new Set();
        revisoes.forEach((r) => {
          const criada = new Date(r.created_date || r.enviado_em || 0).getTime();
          const aberta = ["Enviado", "Contato telefônico"].includes(r.status);
          if (!aberta && criada < limite) return;
          if (r.paciente_id) jaRevisado.add(r.paciente_id);
          if (r.paciente_nome) jaRevisado.add(`nome:${normaliza(r.paciente_nome)}`);
        });

        const alvos = [];
        for (const paciente of pacientes) {
          if (!paciente.email) continue;
          const chaveNome = `nome:${normaliza(paciente.nome)}`;
          if (jaRevisado.has(paciente.id) || jaRevisado.has(chaveNome)) continue;
          const quando = ultimo.get(paciente.id) || ultimo.get(chaveNome);
          if (!quando || quando > limite) continue;

          alvos.push({
            paciente_id: paciente.id,
            paciente_nome: paciente.nome,
            email: paciente.email,
            telefone: paciente.telefone || "",
            ultimo_atendimento: formatadorDia.format(new Date(quando)),
            dias_sem_atendimento: Math.floor((agora - quando) / 86400000),
            enviado_em: new Date(agora).toISOString(),
            prazo_resposta: new Date(agora + PRAZO_DIAS * 86400000).toISOString(),
            mensagem: mensagemRevisao(paciente.nome),
            status: "Enviado",
            envio_status: "Pendente",
          });
        }

        const registros = [];
        const naoEntregues = [];

        for (const alvo of alvos) {
          let envio = "Enviado";
          try {
            const resposta = await base44.integrations.Core.SendEmail({
              to: alvo.email,
              template_name: "RevisaoAtendimento",
              variables: {
                primeiro_nome: primeiroNome(alvo.paciente_nome),
                mensagem: alvo.mensagem,
              },
              category: "marketing",
            });
            if (resposta?.success === false) {
              envio = `Não entregue: ${resposta.reason || resposta.message || "recusado"}`;
              naoEntregues.push(alvo.paciente_nome);
            }
          } catch (erro) {
            envio = `Não entregue: ${erro?.message || "erro no envio"}`;
            naoEntregues.push(alvo.paciente_nome);
          }
          registros.push({ ...alvo, envio_status: envio });
        }

        if (registros.length) await base44.entities.Revisao.bulkCreate(registros);

        const admins = await base44.entities.User.filter({ role: "admin", email: { $exists: true, $ne: "" } });
        const admin = admins[0];

        return Response.json({
          total: registros.length,
          enviados: registros.length - naoEntregues.length,
          nao_entregues: naoEntregues.length,
          email_admin: admin?.email || "",
        });
      },
    },
  },
});