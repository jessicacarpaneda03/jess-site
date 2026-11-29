import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  FileText,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Search,
  Users,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { brl, dataCurta } from "@/lib/format";
import { asList } from "@/lib/queries";

const TELAS = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Pendências", to: "/pendencias", icon: AlertCircle },
  { label: "Agenda & Faturamento", to: "/agenda", icon: CalendarDays },
  { label: "Relatórios", to: "/relatorios", icon: BarChart3 },
  { label: "Planos", to: "/planos", icon: Layers },
  { label: "Pacientes", to: "/pacientes", icon: Users },
  { label: "Projetos", to: "/projetos", icon: FolderKanban },
  { label: "Meus Modelos", to: "/modelos", icon: FileText },
];

const VAZIO = { pacientes: [], atendimentos: [], planos: [], projetos: [], modelos: [] };

export default function BuscaGlobal({ open, onOpenChange }) {
  const navigate = useNavigate();
  const [termo, setTermo] = useState("");
  const [dados, setDados] = useState(VAZIO);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onOpenChange]);

  useEffect(() => {
    const q = termo.trim();
    if (!open || q.length < 2) {
      setDados(VAZIO);
      setBuscando(false);
      return;
    }

    let ativo = true;
    setBuscando(true);
    const busca = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") };

    const timer = setTimeout(async () => {
      const [pacientes, atendimentos, planos, projetos, modelos] = await Promise.all([
        base44.entities.Paciente.filter({ nome: busca }, { limit: 4 }),
        base44.entities.Atendimento.filter({ paciente_nome: busca }, { sort: "-data_hora", limit: 4 }),
        base44.entities.Plano.filter({ nome: busca }, { limit: 3 }),
        base44.entities.Projeto.filter({ nome: busca }, { limit: 3 }),
        base44.entities.Modelo.filter({ titulo: busca }, { limit: 3 }),
      ]);
      if (!ativo) return;
      setDados({
        pacientes: asList(pacientes),
        atendimentos: asList(atendimentos),
        planos: asList(planos),
        projetos: asList(projetos),
        modelos: asList(modelos),
      });
      setBuscando(false);
    }, 250);

    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [termo, open]);

  const irPara = (to, params) => {
    onOpenChange(false);
    setTermo("");
    navigate({ to, params });
  };

  const q = termo.trim().toLowerCase();
  const telas = TELAS.filter((tela) => !q || tela.label.toLowerCase().includes(q));

  const grupos = [
    {
      titulo: "Pacientes",
      itens: dados.pacientes.map((p) => ({
        id: p.id,
        titulo: p.nome,
        detalhe: p.telefone || p.plano_nome || "",
        onSelect: () => irPara("/pacientes/$pacienteId", { pacienteId: p.id }),
      })),
    },
    {
      titulo: "Atendimentos",
      itens: dados.atendimentos.map((a) => ({
        id: a.id,
        titulo: a.paciente_nome,
        detalhe: `${dataCurta(a.data_hora)} · ${brl(a.valor)}`,
        onSelect: () => irPara("/agenda"),
      })),
    },
    {
      titulo: "Planos",
      itens: dados.planos.map((p) => ({
        id: p.id,
        titulo: p.nome,
        detalhe: brl(p.valor_mensal),
        onSelect: () => irPara("/planos"),
      })),
    },
    {
      titulo: "Projetos",
      itens: dados.projetos.map((p) => ({
        id: p.id,
        titulo: p.nome,
        detalhe: p.status || "",
        onSelect: () => irPara("/projetos"),
      })),
    },
    {
      titulo: "Modelos",
      itens: dados.modelos.map((m) => ({
        id: m.id,
        titulo: m.titulo,
        detalhe: m.tipo || "",
        onSelect: () => irPara("/modelos"),
      })),
    },
  ].filter((grupo) => grupo.itens.length);

  const semResultado = q.length >= 2 && !buscando && !grupos.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Buscar no painel</DialogTitle>
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" strokeWidth={1.7} />
          <Input
            value={termo}
            onChange={(event) => setTermo(event.target.value)}
            placeholder="Buscar paciente, atendimento, plano, projeto ou tela"
            className="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-2 py-2">
          {buscando ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">Buscando…</p>
          ) : null}
          {semResultado ? (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              Nada encontrado para “{termo}”.
            </p>
          ) : null}

          {grupos.map((grupo) => (
            <div key={grupo.titulo} className="py-1">
              <p className="px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {grupo.titulo}
              </p>
              {grupo.itens.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onSelect}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-secondary"
                >
                  <span className="min-w-0 truncate text-sm">{item.titulo}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{item.detalhe}</span>
                </button>
              ))}
            </div>
          ))}

          {telas.length ? (
            <div className="py-1">
              <p className="px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Telas
              </p>
              <div className="grid gap-1 px-1 sm:grid-cols-2">
                {telas.map(({ label, to, icon: Icon }) => (
                  <button
                    key={to}
                    type="button"
                    onClick={() => irPara(to)}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-secondary"
                  >
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.7} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}