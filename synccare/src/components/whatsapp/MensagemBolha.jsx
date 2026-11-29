import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

export default function MensagemBolha({ mensagem }) {
  const minha = mensagem.role === "user";
  const conteudo = mensagem.content || "";

  return (
    <div className={cn("flex", minha ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm",
          minha
            ? "bg-primary text-primary-foreground"
            : "border border-border/80 bg-secondary/40 text-foreground"
        )}
      >
        {minha ? (
          <p className="whitespace-pre-wrap">{conteudo}</p>
        ) : (
          <div className="prose prose-sm max-w-none [&_p]:my-1 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0">
            <ReactMarkdown>{conteudo}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}