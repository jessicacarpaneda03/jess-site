import { createFileRoute } from "@tanstack/react-router";

const FUSO = "America/Sao_Paulo";

const asList = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

const formatarData = (iso) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date(iso));

const formatarHora = (iso) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

const pagina = ({ titulo, mensagem, detalhe = "" }) => `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${titulo} · SyncCare Pro</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f8f3ec;font-family:Inter,Helvetica,Arial,sans-serif;color:#17100c;padding:24px">
    <div style="max-width:480px;width:100%;background:#fefdfb;border:1px solid #d6c9bd;border-radius:16px;padding:40px 32px;text-align:center">
      <img src="https://media.base44.com/images/public/6b0bc5a9dec72118b04b53ea/6c379dcf8c7b453b69548b0018bb004c_logo.png" alt="SyncCare Pro" width="48" style="display:block;margin:0 auto 24px" />
      <h1 style="font-family:Fraunces,Georgia,serif;font-size:26px;line-height:1.2;margin:0 0 12px">${titulo}</h1>
      <p style="font-size:15px;line-height:1.6;color:#625147;margin:0">${mensagem}</p>
      ${detalhe ? `<p style="font-size:14px;line-height:1.6;color:#17100c;margin:20px 0 0;padding-top:20px;border-top:1px solid #d6c9bd">${detalhe}</p>` : ""}
      <p style="font-size:12px;color:#625147;margin:28px 0 0">Jéssica · atendimento em psicologia clínica</p>
    </div>
  </body>
</html>`;

export const Route = createFileRoute("/api/confirmacao/$token")({
  server: {
    handlers: {
      GET: async ({ params, context }) => {
        const responder = (corpo) =>
          new Response(corpo, { headers: { "content-type": "text/html; charset=utf-8" } });

        const token = String(params.token || "");
        if (!/^[A-Za-z0-9]{8,64}$/.test(token)) {
          return responder(
            pagina({
              titulo: "Link inválido",
              mensagem: "Este link de confirmação não está completo. Abra novamente o botão do e-mail.",
            })
          );
        }

        const base44 = context.getBase44().asServiceRole;
        const [atendimento] = asList(
          await base44.entities.Atendimento.filter({ confirmacao_token: token }, { limit: 1 })
        );

        if (!atendimento) {
          return responder(
            pagina({
              titulo: "Atendimento não encontrado",
              mensagem: "Não localizei este atendimento. Talvez ele tenha sido alterado na agenda.",
            })
          );
        }

        const quando = `${formatarData(atendimento.data_hora)}, às ${formatarHora(atendimento.data_hora)}`;

        if (atendimento.status === "Cancelado" || atendimento.status === "Faltou") {
          return responder(
            pagina({
              titulo: "Atendimento não está ativo",
              mensagem: "Este atendimento foi cancelado ou marcado como falta, então não há o que confirmar.",
              detalhe: quando,
            })
          );
        }

        if (atendimento.status === "Confirmado") {
          return responder(
            pagina({
              titulo: "Presença já confirmada",
              mensagem: "Já registrei a sua confirmação. Vou te esperar.",
              detalhe: quando,
            })
          );
        }

        if (atendimento.status === "Realizado") {
          return responder(
            pagina({
              titulo: "Atendimento já realizado",
              mensagem: "Este atendimento já aconteceu. Nada a confirmar por aqui.",
              detalhe: quando,
            })
          );
        }

        await base44.entities.Atendimento.update(atendimento.id, {
          status: "Confirmado",
          confirmado_em: new Date().toISOString(),
          alerta_confirmacao: false,
        });

        return responder(
          pagina({
            titulo: "Presença confirmada",
            mensagem: "Obrigada por confirmar. Já registrei aqui na agenda e vou te esperar.",
            detalhe: quando,
          })
        );
      },
    },
  },
});