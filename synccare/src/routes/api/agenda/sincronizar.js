import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { nomeDoPaciente, nomeValido } from "@/lib/nomePaciente";

const normaliza = (texto) =>
  (texto || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const formatador = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const diaHora = (valor) => (valor ? formatador.format(new Date(valor)) : "");

const asLista = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

// Lê a Google Agenda conectada e transforma os eventos que parecem sessão em atendimentos.
export const Route = createFileRoute("/api/agenda/sincronizar")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const base44 = context.getBase44().asServiceRole;
        const { accessToken } = await base44.connectors.getConnection("googlecalendar");

        const inicio = new Date(Date.now() - 7 * 86400000).toISOString();
        const fim = new Date(Date.now() + 45 * 86400000).toISOString();

        const params = new URLSearchParams({
          timeMin: inicio,
          timeMax: fim,
          singleEvents: "true",
          orderBy: "startTime",
          maxResults: "100",
        });

        const resposta = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        if (!resposta.ok) {
          return Response.json({ status: "api_error", codigo: resposta.status });
        }

        const json = await resposta.json();
        const eventos = (json.items || [])
          .filter((evento) => evento.start?.dateTime && evento.status !== "cancelled")
          .filter((evento) => !normaliza(evento.summary).includes("cancelad"))
          .map((evento) => ({
            id: evento.id,
            titulo: evento.summary || "Compromisso",
            inicio: evento.start.dateTime,
            fim: evento.end?.dateTime || evento.start.dateTime,
            descricao: evento.description || "",
          }));

        const pacientes = asLista(await base44.entities.Paciente.list({ limit: 500 }));
        const existentes = asLista(
          await base44.entities.Atendimento.filter(
            { data_hora: { $gte: inicio, $lt: fim } },
            { limit: 500 }
          )
        );

        const idsExistentes = new Set(existentes.map((a) => a.google_event_id).filter(Boolean));
        const horariosExistentes = new Set(existentes.map((a) => diaHora(a.data_hora)));

        const criados = [];

        for (const evento of eventos) {
          if (idsExistentes.has(evento.id) || horariosExistentes.has(diaHora(evento.inicio))) {
            continue;
          }

          const titulo = normaliza(evento.titulo);
          let paciente = pacientes.find((p) => {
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

          const duracao = Math.max(
            15,
            Math.round((new Date(evento.fim) - new Date(evento.inicio)) / 60000) || 50
          );

          criados.push({
            paciente_id: paciente?.id || "",
            paciente_nome: paciente?.nome || evento.titulo,
            data_hora: evento.inicio,
            duracao_min: duracao,
            modalidade: "Online",
            status: "Agendado",
            valor: Number(paciente?.valor_sessao) || 0,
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

        return Response.json({ status: "ok", eventos: eventos.length, criados: criados.length });
      },
    },
  },
});