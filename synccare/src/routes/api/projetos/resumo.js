import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { STATUS_ATIVOS, resumirProjetos } from "@/lib/projetos";

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

const brl = (valor) =>
  (Number(valor) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Resumo semanal: total lançado por projeto ativo e conclusão pelo plano associado.
export const Route = createFileRoute("/api/projetos/resumo")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const base44 = context.getBase44().asServiceRole;

        const projetos = asList(
          await base44.entities.Projeto.list({ sort: "nome", limit: 200 })
        ).filter((p) => STATUS_ATIVOS.includes(p.status));
        const lancamentos = asList(await base44.entities.Lancamento.list({ limit: 2000 }));
        const planos = asList(await base44.entities.Plano.list({ limit: 200 }));

        const resumo = resumirProjetos(projetos, lancamentos, planos);
        const totalGeral = resumo.reduce((soma, item) => soma + item.total, 0);

        const linhas = resumo
          .map(
            (item) =>
              `${item.nome} · ${brl(item.total)} · ${
                item.conclusao === null ? "sem plano associado" : `${item.conclusao}% concluído`
              }`
          )
          .join("<br>");

        const admins = await base44.entities.User.filter({ role: "admin", email: { $exists: true, $ne: "" } });
        const admin = admins[0];
        const periodo = new Intl.DateTimeFormat("pt-BR", {
          timeZone: "America/Sao_Paulo",
          day: "2-digit",
          month: "long",
          year: "numeric",
        }).format(new Date());

        return Response.json({
          periodo,
          projetos: resumo.length,
          total_geral: totalGeral,
          total_formatado: brl(totalGeral),
          linhas,
          email_admin: admin?.email || "",
        });
      },
    },
  },
});