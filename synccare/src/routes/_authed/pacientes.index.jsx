import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Pencil, Plus, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/common/PageHeader";
import PacienteDialog from "@/components/pacientes/PacienteDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { brl } from "@/lib/format";
import { asList, useAsync } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/pacientes/")({
  component: TabelaPacientes,
  head: () => ({ meta: [{ title: "Tabela de Pacientes · Dra. Jéssica" }] }),
});

const iniciais = (nome) =>
  nome
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

function TabelaPacientes() {
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");
  const [dialog, setDialog] = useState({ open: false, paciente: null });

  const { data, loading, reload } = useAsync(async () => {
    const [pacientes, planos] = await Promise.all([
      base44.entities.Paciente.list({ sort: "nome", limit: 300 }),
      base44.entities.Plano.list({ sort: "nome", limit: 100 }),
    ]);
    return { pacientes: asList(pacientes), planos: asList(planos) };
  }, []);

  const pacientes = data?.pacientes || [];
  const planos = data?.planos || [];
  const termo = busca.trim().toLowerCase();
  const filtrados = termo
    ? pacientes.filter(
        (p) =>
          p.nome?.toLowerCase().includes(termo) ||
          p.telefone?.toLowerCase().includes(termo) ||
          p.email?.toLowerCase().includes(termo)
      )
    : pacientes;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Quem você acompanha"
        title="Tabela de Pacientes"
        description="Todos os pacientes, contato, plano e valor combinado."
      >
        <Button onClick={() => setDialog({ open: true, paciente: null })}>
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.7} />
          Novo paciente
        </Button>
      </PageHeader>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, telefone ou e-mail"
          className="pl-9"
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
        {loading ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ) : filtrados.length ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Paciente</TableHead>
                  <TableHead>Contato</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead>Frequência</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtrados.map((paciente) => (
                  <TableRow
                    key={paciente.id}
                    className="cursor-pointer"
                    onClick={() =>
                      navigate({ to: "/pacientes/$pacienteId", params: { pacienteId: paciente.id } })
                    }
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-secondary text-[11px] font-medium text-secondary-foreground">
                          {iniciais(paciente.nome || "?")}
                        </span>
                        <span className="font-medium">{paciente.nome}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {paciente.telefone || paciente.email || "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{paciente.plano_nome || "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{paciente.frequencia || "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">{brl(paciente.valor_sessao)}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px]",
                          paciente.ativo === false
                            ? "border-border bg-muted text-muted-foreground"
                            : "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                        )}
                      >
                        {paciente.ativo === false ? "Inativo" : "Ativo"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setDialog({ open: true, paciente });
                        }}
                        className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                        aria-label="Editar paciente"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-lg">
              {termo ? "Nenhum paciente encontrado" : "Nenhum paciente cadastrado"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {termo
                ? "Tente outro nome ou telefone."
                : "Cadastre seus pacientes para vincular atendimentos e cobranças."}
            </p>
          </div>
        )}
      </div>

      <PacienteDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        paciente={dialog.paciente}
        planos={planos}
        onSaved={reload}
      />
    </div>
  );
}