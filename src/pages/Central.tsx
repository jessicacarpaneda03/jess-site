import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowUpRight, LayoutDashboard } from "lucide-react";
import { centralGroups, type CentralLink } from "@/data/central";
import { doctor } from "@/data/protocol";

const cardClass =
  "group flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-card/80";

function LinkCard({ link }: { link: CentralLink }) {
  const body = (
    <>
      <div>
        <p className="flex items-center justify-between gap-2 font-display text-lg text-foreground">
          {link.label}
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{link.description}</p>
      </div>
      {link.emBreve ? (
        <span className="mt-4 text-[11px] uppercase tracking-widest text-muted-foreground">Em breve no painel</span>
      ) : link.href.startsWith("/painel") ? (
        <span className="mt-4 text-[11px] uppercase tracking-widest text-muted-foreground">Painel do consultório</span>
      ) : null}
    </>
  );

  if (link.emBreve) {
    return <div className={`${cardClass} pointer-events-none opacity-60`}>{body}</div>;
  }
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer noopener" className={cardClass}>
        {body}
      </a>
    );
  }
  return (
    <Link to={link.href} className={cardClass}>
      {body}
    </Link>
  );
}

export default function Central() {
  return (
    <main className="min-h-screen bg-background">
      <Helmet>
        <title>Central do consultório — {doctor.name}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="mx-auto max-w-6xl px-6 py-12 md:py-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-1.5 text-xs font-medium text-muted-foreground">
          <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
          Central do consultório
        </div>
        <h1 className="mt-6 max-w-3xl text-4xl leading-tight md:text-6xl">Tudo do consultório em um lugar.</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">
          Agenda, pacientes, follow-ups e financeiro ficam no painel do consultório, com login. O protocolo, as respostas
          prontas e os materiais do Doctoralia continuam aqui, como antes.
        </p>

        <div className="mt-12 space-y-12">
          {centralGroups.map((group) => (
            <section key={group.title}>
              <h2 className="text-2xl md:text-3xl">{group.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{group.description}</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.links.map((link) => (
                  <LinkCard key={link.label} link={link} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-16 text-sm text-muted-foreground">
          <Link to="/" className="underline underline-offset-4 hover:text-foreground">
            Voltar ao protocolo de atendimento
          </Link>
        </p>
      </div>
    </main>
  );
}
