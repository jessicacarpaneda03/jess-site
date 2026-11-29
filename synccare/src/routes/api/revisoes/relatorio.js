import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

const em = (valor) => new Date(valor || 0).getTime();

// Números da semana para o relatório de revisões sem resposta.
export const Route = createFileRoute("/api/revisoes/relatorio")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const base44 = context.getBase44().asServiceRole;
        const desde = Date.now() - 7 * 86400000;

        const revisoes = asList(
          await base44.entities.Revisao.list({ sort: "-created_date", limit: 500 })
        );

        const enviados = revisoes.filter(
          (r) => em(r.enviado_em || r.created_date) >= desde
        ).length;

        const semResposta = revisoes.filter(
          (r) => r.status === "Contato telefônico" && em(r.tarefa_criada_em || r.updated_date) >= desde
        );

        const respondidos = revisoes.filter(
          (r) => r.status === "Respondido" && em(r.updated_date) >= desde
        ).length;

        const pendentes = revisoes.filter((r) => r.status === "Enviado").length;

        const admins = await base44.entities.User.filter({ role: "admin", email: { $exists: true, $ne: "" } });
        const admin = admins[0];

        return Response.json({
          enviados,
          sem_resposta: semResposta.length,
          respondidos,
          pendentes,
          lista: semResposta.slice(0, 8).map((r) => r.paciente_nome).join(", ") || "Nenhum",
          email_admin: admin?.email || "",
        });
      },
    },
  },
});