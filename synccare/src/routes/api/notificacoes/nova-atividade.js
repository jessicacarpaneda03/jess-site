import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { requireUserRoute } from "@/lib/auth-middleware";

const Corpo = z.object({
  tipo: z.enum(["paciente", "atendimento"]),
  nome: z.string().min(1).max(160),
  quando: z.string().max(80).optional(),
  detalhe: z.string().max(400).optional(),
});

export const Route = createFileRoute("/api/notificacoes/nova-atividade")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const dados = Corpo.parse(await request.json());
        const base44 = context.getBase44().asServiceRole;

        const admins = await base44.entities.User.filter({ role: "admin", email: { $exists: true, $ne: "" } });
        const destinatarios = [...new Set(admins.map((u) => u.email))];

        const tipoLabel =
          dados.tipo === "paciente" ? "Novo paciente cadastrado" : "Novo atendimento na agenda";

        const enviados = [];
        for (const email of destinatarios) {
          await base44.integrations.Core.SendEmail({
            to: email,
            template_name: "AvisoSyncCare",
            variables: {
              tipo_label: tipoLabel,
              nome: dados.nome,
              quando: dados.quando || "",
              detalhe: dados.detalhe || "",
            },
            category: "transactional",
          });
          enviados.push(email);
        }

        return Response.json({ enviados });
      },
    },
  },
});