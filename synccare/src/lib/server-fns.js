import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const AGENDA_SCHEMA = {
  type: "object",
  properties: {
    atendimentos: {
      type: "array",
      items: {
        type: "object",
        properties: {
          paciente: { type: "string", description: "Nome do paciente" },
          data: { type: "string", description: "Data no formato AAAA-MM-DD" },
          hora: { type: "string", description: "Hora no formato HH:MM (24h)" },
          valor: { type: "number" },
          observacoes: { type: "string" },
        },
        required: ["paciente", "data"],
      },
    },
  },
  required: ["atendimentos"],
};

export const listarEventosGoogle = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ inicio: z.string().max(40), fim: z.string().max(40) }))
  .handler(async ({ data, context }) => {
    const { accessToken } = await context
      .getBase44()
      .asServiceRole.connectors.getConnection("googlecalendar");

    const params = new URLSearchParams({
      timeMin: data.inicio,
      timeMax: data.fim,
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "250",
    });

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    if (!response.ok) {
      throw new Error(`Google Calendar ${response.status}`);
    }

    const json = await response.json();

    return {
      eventos: (json.items || [])
        .filter((event) => event.start?.dateTime)
        .map((event) => ({
          id: event.id,
          titulo: event.summary || "Atendimento",
          inicio: event.start.dateTime,
          fim: event.end?.dateTime || event.start.dateTime,
          descricao: event.description || "",
        })),
    };
  });

const NOTION_VERSION = "2025-09-03";

async function notionRequest(context, path, init) {
  const { accessToken } = await context
    .getBase44()
    .asServiceRole.connectors.getConnection("notion");

  const response = await fetch(`https://api.notion.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) throw new Error(`Notion ${response.status}`);
  return response.json();
}

const comHorario = (valor) => (valor.includes("T") ? valor : `${valor}T09:00:00-03:00`);
const dia = (ms) => new Date(ms).toISOString().slice(0, 10);

export const listarBasesNotion = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const json = await notionRequest(context, "/search", {
      method: "POST",
      body: JSON.stringify({
        filter: { value: "data_source", property: "object" },
        page_size: 100,
      }),
    });

    return {
      fontes: (json.results || []).map((item) => ({
        id: item.id,
        titulo:
          (item.title || []).map((t) => t.plain_text).join("").trim() ||
          item.name ||
          "Base sem título",
      })),
    };
  });

export const lerAgendaNotion = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      dataSourceId: z.string().min(1).max(120),
      inicio: z.string().max(40),
      fim: z.string().max(40),
    })
  )
  .handler(async ({ data, context }) => {
    const schema = await notionRequest(context, `/data_sources/${data.dataSourceId}`, {
      method: "GET",
    });
    const propData = Object.entries(schema.properties || {}).find(([, p]) => p.type === "date");

    const corpo = { page_size: 100 };
    if (propData) {
      corpo.filter = {
        and: [
          { property: propData[0], date: { on_or_after: dia(new Date(data.inicio).getTime()) } },
          {
            property: propData[0],
            date: { on_or_before: dia(new Date(data.fim).getTime() - 86400000) },
          },
        ],
      };
      corpo.sorts = [{ property: propData[0], direction: "ascending" }];
    }

    const json = await notionRequest(context, `/data_sources/${data.dataSourceId}/query`, {
      method: "POST",
      body: JSON.stringify(corpo),
    });

    const de = new Date(data.inicio).getTime();
    const ate = new Date(data.fim).getTime();

    const itens = (json.results || [])
      .map((page) => {
        const props = Object.values(page.properties || {});
        const titulo = (props.find((p) => p.type === "title")?.title || [])
          .map((t) => t.plain_text)
          .join("")
          .trim();
        const dataProp = props.find((p) => p.type === "date" && p.date?.start);
        if (!dataProp) return null;
        const descricao = (props.find((p) => p.type === "rich_text")?.rich_text || [])
          .map((t) => t.plain_text)
          .join("")
          .trim();

        return {
          id: page.id,
          titulo: titulo || "Compromisso",
          inicio: comHorario(dataProp.date.start),
          fim: dataProp.date.end ? comHorario(dataProp.date.end) : "",
          descricao,
        };
      })
      .filter(Boolean)
      .filter((item) => {
        const t = new Date(item.inicio).getTime();
        return t >= de && t < ate;
      })
      .sort((a, b) => new Date(a.inicio) - new Date(b.inicio));

    return { itens };
  });

export const extrairAgenda = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ file_url: z.string().min(1).max(2000) }))
  .handler(async ({ data, context }) => {
    const result = await context
      .getBase44()
      .asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
        file_url: data.file_url,
        json_schema: AGENDA_SCHEMA,
      });

    if (result?.status !== "success") {
      throw new Error(result?.details || "Não foi possível ler o arquivo.");
    }

    const output = result.output;
    const lista = Array.isArray(output) ? output : output?.atendimentos || [];

    return { atendimentos: lista };
  });

export const atualizarFollowUp = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({ id: z.string().min(1).max(120), status: z.enum(["Enviado", "Ignorado"]) })
  )
  .handler(({ data, context }) =>
    context.getBase44().entities.FollowUp.update(data.id, {
      status: data.status,
      ...(data.status === "Enviado" ? { enviado_em: new Date().toISOString() } : {}),
    })
  );