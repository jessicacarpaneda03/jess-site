import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { asList, useAsync } from "@/lib/queries";

export default function NovaConversaDialog({ agentName, onCriada }) {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [criando, setCriando] = useState(false);
  const { data } = useAsync(() => base44.entities.Paciente.list("-created_date", 200), []);
  const pacientes = asList(data);

  const criar = async () => {
    const escolhido = nome.trim();
    if (!escolhido || criando) return;
    setCriando(true);
    try {
      const conversa = await base44.agents.createConversation({
        agent_name: agentName,
        metadata: { name: escolhido, description: `Atendimento de ${escolhido}` },
      });
      setAberto(false);
      setNome("");
      onCriada?.(conversa?.id);
      toast.success("Conversa criada.");
    } catch (erro) {
      toast.error("Não foi possível criar a conversa.");
    } finally {
      setCriando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.8} />
          Nova conversa
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Abrir conversa</DialogTitle>
          <DialogDescription>
            Escolha um paciente ou digite um nome para iniciar um atendimento pelo WhatsApp.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Paciente</Label>
            <Select value={nome} onValueChange={setNome}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um paciente" />
              </SelectTrigger>
              <SelectContent>
                {pacientes.map((paciente) => (
                  <SelectItem key={paciente.id} value={paciente.nome}>
                    {paciente.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nome-conversa">Ou digite o nome</Label>
            <Input
              id="nome-conversa"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              placeholder="Nome do paciente"
            />
          </div>

          <Button className="w-full" onClick={criar} disabled={criando || !nome.trim()}>
            {criando ? "Criando…" : "Criar conversa"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}