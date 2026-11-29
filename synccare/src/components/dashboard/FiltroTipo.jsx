import { SlidersHorizontal } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FiltroTipo({ tipos = [], value, onChange }) {
  if (!tipos.length) return null;

  return (
    <div className="flex items-center gap-2">
      <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.8} />
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-8 w-[200px] rounded-full bg-background text-xs">
          <SelectValue placeholder="Tipo de atendimento" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Todos">Todos os tipos</SelectItem>
          {tipos.map((tipo) => (
            <SelectItem key={tipo} value={tipo}>
              {tipo}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}