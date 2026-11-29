import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS } from "@/lib/marketing";

export default function StatusRapido({ item, onChanged }) {
  const mudar = async (status) => {
    const extra =
      status === "Publicado" && !item.data_publicacao
        ? { data_publicacao: new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }) }
        : {};
    await base44.entities.ConteudoMarketing.update(item.id, { status, ...extra });
    toast.success(`Status alterado para ${status}.`);
    onChanged?.();
  };

  return (
    <Select value={item.status || "Rascunho"} onValueChange={mudar}>
      <SelectTrigger className="h-7 w-auto gap-1 rounded-full px-2.5 text-[11px]" aria-label="Status do material">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS.map((s) => (
          <SelectItem key={s} value={s}>{s}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}