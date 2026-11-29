import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  FileText,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  MailCheck,
  Megaphone,
  MessageCircle,
  RefreshCw,
  Search,
  Users,
  Wallet,
} from "lucide-react";
import BuscaGlobal from "@/components/busca/BuscaGlobal";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pendencias", label: "Pendências", icon: AlertCircle },
  { to: "/agenda", label: "Agenda & Faturamento", icon: CalendarDays },
  { to: "/financeiro", label: "Financeiro", icon: Wallet },
  { to: "/agendas", label: "Painel de Agendas", icon: CalendarRange },
  { to: "/whatsapp", label: "WhatsApp", icon: MessageCircle },
  { to: "/followups", label: "Follow-ups", icon: CalendarClock },
  { to: "/revisoes", label: "Revisões", icon: MailCheck },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/planos", label: "Planos de Acompanhamento", icon: Layers },
  { to: "/pacientes", label: "Tabela de Pacientes", icon: Users },
  { to: "/projetos", label: "Projetos", icon: FolderKanban },
  { to: "/modelos", label: "Meus Modelos", icon: FileText },
  { to: "/marketing", label: "Marketing & Instagram", icon: Megaphone },
];

const EXTRA = [{ to: "/sincronizar", label: "Sincronizar agenda", icon: RefreshCw }];

// Protocolo de atendimento e respostas prontas (site da Dra. Jéssica, fora deste painel).
const PROTOCOLO_URL = "https://doctoralia-care-connect.lovable.app/central";

function isActive(pathname, to) {
  return to === "/" ? pathname === "/" : pathname.startsWith(to);
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3 px-1">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary font-display text-lg text-primary-foreground">
        J
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg text-foreground">Dra. Jéssica</span>
        <span className="block text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          consultório
        </span>
      </span>
    </Link>
  );
}

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [buscaAberta, setBuscaAberta] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border/70 bg-sidebar/60 px-5 py-8 backdrop-blur lg:flex">
        <Brand />
        <button
          type="button"
          onClick={() => setBuscaAberta(true)}
          className="mt-6 flex w-full items-center gap-2 rounded-xl border border-border/80 bg-card/70 px-3 py-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <Search className="h-4 w-4" strokeWidth={1.7} />
          <span className="flex-1 text-left">Buscar…</span>
          <kbd className="rounded border border-border/80 px-1 font-mono text-[10px]">⌘K</kbd>
        </button>
        <nav className="mt-5 space-y-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] leading-tight transition-colors",
                isActive(pathname, to)
                  ? "bg-card text-foreground shadow-[0_1px_0_rgba(0,0,0,0.03)]"
                  : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.7} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-border/70 pt-4">
          {EXTRA.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition-colors",
                isActive(pathname, to)
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.7} />
              {label}
            </Link>
          ))}
          <a
            href={PROTOCOLO_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <BookOpen className="h-4 w-4" strokeWidth={1.7} />
            Protocolo e respostas
          </a>
        </div>
        <div className="mt-auto space-y-3 rounded-2xl border border-border/70 bg-card/70 p-4">
          <div>
            <p className="truncate text-sm font-medium">{user?.full_name || user?.email}</p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Painel particular
            </p>
          </div>
          <button
            onClick={() => logout()}
            className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" /> Sair
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <Brand />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setBuscaAberta(true)}
              aria-label="Buscar"
              className="grid h-8 w-8 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Search className="h-4 w-4" strokeWidth={1.7} />
            </button>
            <button
              onClick={() => logout()}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Sair
            </button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                isActive(pathname, to)
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-border/80 text-muted-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
              {label}
            </Link>
          ))}
          {EXTRA.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                isActive(pathname, to)
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-border/80 text-muted-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-7 sm:px-8 lg:px-12 lg:py-12">
          {children}
        </div>
      </main>

      <BuscaGlobal open={buscaAberta} onOpenChange={setBuscaAberta} />
    </div>
  );
}