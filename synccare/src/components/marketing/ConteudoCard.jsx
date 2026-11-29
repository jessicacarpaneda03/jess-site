import { useState } from "react";
import { Copy, Pencil, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { publicarMaterial, textoCompleto } from "@/lib/marketing";
import StatusRapido from "@/components/marketing/StatusRapido";

const ICONE = "grid h-7 w-7 place-items-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:text-foreground";

export default function ConteudoCard({ item, onEdit, onChanged }) {
  const [publicando, setPublicando] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoCompleto(item));
      toast.success("Material copiado.");
    } catch {
      toast.error("Não foi possível copiar.");
    }
  };

  const publicar = async () => {
    setPublicando(true);
    try {
      await publicarMaterial(item);
      toast.success("Texto copiado e material marcado como publicado.");
      onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Não foi possível publicar.");
    } finally {
      setPublicando(false);
    }
  };

  return (
    <article className="flex flex-col rounded-3xl border border-border/70 bg-card p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <StatusRapido item={item} onChanged={onChanged} />
        {[item.canal, item.tipo, item.origem].filter(Boolean).map((tag) => (
          <span key={tag} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
            {tag}
          </span>
        ))}
        <div className="ml-auto flex gap-1">
          <button type="button" onClick={copiar} aria-label="Copiar material" className={ICONE}>
            <Copy className="h-3.5 w-3.5" />
          </button>
          {onEdit && (
            <button type="button" onClick={() => onEdit(item)} aria-label="Editar material" className={ICONE}>
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      <p className="mt-3 font-display text-base leading-snug">{item.titulo}</p>
      <p className="mt-2 line-clamp-6 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
        {item.conteudo || item.legenda || "Sem texto."}
      </p>
      {item.hashtags && <p className="mt-2 line-clamp-2 text-xs text-accent">{item.hashtags}</p>}
      {item.link_referencia && (
        <a href={item.link_referencia} target="_blank" rel="noreferrer" className="mt-3 text-xs underline underline-offset-4">
          Ver material original
        </a>
      )}
      <div className="mt-auto pt-4">
        {item.status === "Publicado" ? (
          <p className="text-xs text-muted-foreground">Publicado{item.data_publicacao ? ` em ${item.data_publicacao.split("-").reverse().join("/")}` : ""}</p>
        ) : (
          <Button size="sm" variant="outline" className="w-full" onClick={publicar} disabled={publicando}>
            <Send className="mr-2 h-3.5 w-3.5" strokeWidth={1.7} />
            {publicando ? "Publicando..." : "Publicar"}
          </Button>
        )}
      </div>
    </article>
  );
}