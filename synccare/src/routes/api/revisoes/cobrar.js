import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

// E-mails de revisão sem resposta há 3 dias viram tarefa de contato telefônico.
export const Route = createFileRoute("/api/revisoes/cobrar")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const base44 = context.getBase44().asServiceRole;
        const agora = new Date();

        const pendentes = asList(
          await base44.entities.Revisao.filter({ status: "Enviado" }, { limit: 500 })
        );

        const vencidas = pendentes.filter(
          (r) => r.prazo_resposta && new Date(r.prazo_resposta) <= agora
        );

        if (vencidas.length) {
          await base44.entities.Revisao.bulkUpdate(
            vencidas.map((r) => ({
              id: r.id,
              status: "Contato telefônico",
              tarefa_criada_em: agora.toISOString(),
            }))
          );
        }

        return Response.json({
          tarefas: vencidas.length,
          nomes: vencidas.map((r) => r.paciente_nome),
        });
      },
    },
  },
});