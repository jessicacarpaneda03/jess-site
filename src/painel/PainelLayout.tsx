import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { LogOut } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const MENU = [
  { to: "/painel", rotulo: "Resumo", fim: true },
  { to: "/painel/agenda", rotulo: "Agenda e faturamento" },
  { to: "/painel/pacientes", rotulo: "Pacientes" },
  { to: "/painel/followups", rotulo: "Follow-ups" },
  { to: "/painel/financeiro", rotulo: "Financeiro" },
  { to: "/painel/planos", rotulo: "Planos" },
  { to: "/painel/modelos", rotulo: "Modelos" },
  { to: "/painel/acessos", rotulo: "Acessos de IA" },
];

export default function PainelLayout() {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSessao(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessao(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (sessao === null) navigate(`/login?next=${encodeURIComponent(pathname)}`, { replace: true });
  }, [sessao, navigate, pathname]);

  if (!sessao) return <main className="min-h-screen bg-background" />;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Painel do consultório · Dra. Jéssica</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link to="/painel" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-display text-primary-foreground">J</span>
            <span className="leading-tight">
              <span className="block font-display text-base text-foreground">Dra. Jéssica</span>
              <span className="block text-[11px] uppercase tracking-widest text-muted-foreground">consultório</span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link to="/central">Protocolo</Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()} aria-label="Sair">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 md:px-6">
          {MENU.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.fim}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition-colors ${
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-card hover:text-foreground"
                }`
              }
            >
              {m.rotulo}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
