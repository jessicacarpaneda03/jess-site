import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Download, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { dataCurta, hora } from "@/lib/format";
import { exportarDocumentoPdf } from "@/lib/exportar";
import { primeiroNome } from "@/lib/format";
import { enviarDocumentoWhatsApp } from "@/lib/modelo-fns";
import { dadosModelo, preencherModelo, VARIAVEIS } from "@/lib/modelos";
import { asList } from "@/lib/queries";

export default function PreencherModelo({ open, onOpenChange, modelo }) {
  const [pacientes, setPacientes] = useState([]);
  const [atendimentos, setAtendimentos] = useState([]);
  const [pacienteId, setPacienteId] = useState("");
  const [atendimentoId, setAtendimentoId] = useState("");
  const [texto, setTexto] = useState("");
  const [enviandoWhats, setEnviandoWhats] = useState(false);
  const enviarWhatsApp = useServerFn(enviarDocumentoWhatsApp);

  useEffect(() => {
    if (!open) return;
    setPacienteId("");
    setAtendimentoId("");
    setAtendimentos([]);
    setTexto(modelo?.conteudo || "");
    base44.entities.Paciente.list("nome", 500).then((lista) => setPacientes(asList(lista)));
  }, [open, modelo]);

  const paciente = pacientes.find((item) => item.id === pacienteId) || null;

  useEffect(() => {
    if (!paciente) {
      setAtendimentos([]);
      setAtendimentoId("");
      return;
    }
    base44.entities.Atendimento.filter(
      {
        $or: [{ paciente_id: paciente.id }, { paciente_nome: paciente.nome }],
      },
      { sort: "-data_hora", limit: 20 }
    ).then((lista) => setAtendimentos(asList(lista)));
    setAtendimentoId("");
  }, [paciente]);

  const atendimento = atendimentos.find((item) => item.id === atendimentoId) || null;

  useEffect(() => {
    if (!open || !modelo) return;
    setTexto(preencherModelo(modelo.conteudo, dadosModelo(paciente, atendimento)));
  }, [open, modelo, paciente, atendimento]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Documento copiado.");
    } catch {
      toast.error("Não foi possível copiar.");
    }
  };

  const identificacao = [
    paciente?.nome || "",
    atendimento ? `${dataCurta(atendimento.data_hora)} · ${hora(atendimento.data_hora)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const baixar = () => {
    exportarDocumentoPdf({
      titulo: modelo?.titulo || "Documento",
      subtitulo: identificacao,
      texto,
      arquivo: (modelo?.titulo || "documento").toLowerCase().replace(/\s+/g, "-"),
    });
  };

  const enviarParaPaciente = async () => {
    if (!paciente) {
      toast.error("Escolha o paciente antes de enviar.");
      return;
    }
    if (!texto.trim()) {
      toast.error("O documento está vazio.");
      return;
    }
    setEnviandoWhats(true);
    try {
      await enviarWhatsApp({
        data: {
          pacienteNome: paciente.nome,
          pacienteTelefone: paciente.telefone || undefined,
          titulo: modelo?.titulo || "Documento",
          texto,
        },
      });
      toast.success(`Documento enviado no WhatsApp de ${primeiroNome(paciente.nome)}.`);
    } catch {
      toast.error("Não foi possível enviar no WhatsApp.");
    } finally {
      setEnviandoWhats(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Preencher modelo</DialogTitle>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Paciente</Label>
            <Select value={pacienteId} onValueChange={setPacienteId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o paciente" />
              </SelectTrigger>
              <SelectContent>
                {pacientes.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Consulta</Label>
            <Select
              value={atendimentoId}
              onValueChange={setAtendimentoId}
              disabled={!atendimentos.length}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={atendimentos.length ? "Selecione a consulta" : "Sem consultas"}
                />
              </SelectTrigger>
              <SelectContent>
                {atendimentos.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {`${dataCurta(item.data_hora)} · ${hora(item.data_hora)} · ${item.tipo_consulta || "Consulta"}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Documento preenchido</Label>
          <Textarea
            value={texto}
            onChange={(event) => setTexto(event.target.value)}
            rows={14}
            className="font-body text-sm leading-relaxed"
          />
          <p className="text-[11px] text-muted-foreground">
            Variáveis: {VARIAVEIS.map((chave) => `{{${chave}}}`).join(" · ")}
          </p>
          {paciente ? null : (
            <p className="text-[11px] text-amber-700">
              Escolha o paciente para liberar o envio no WhatsApp.
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
          <Button variant="outline" onClick={copiar}>
            <Copy className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Copiar
          </Button>
          <Button variant="outline" onClick={baixar}>
            <Download className="mr-2 h-4 w-4" strokeWidth={1.7} />
            Baixar PDF
          </Button>
          <Button onClick={enviarParaPaciente} disabled={enviandoWhats || !paciente}>
            <MessageCircle className="mr-2 h-4 w-4" strokeWidth={1.7} />
            {enviandoWhats ? "Enviando…" : "Enviar para paciente"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}