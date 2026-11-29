import { createFileRoute } from "@tanstack/react-router";
import UnsubscribeCard from "@/components/emails/UnsubscribeCard";

export const Route = createFileRoute("/unsubscribe")({
  component: Unsubscribe,
  head: () => ({ meta: [{ title: "Cancelar inscrição · SyncCare Pro" }, { name: "robots", content: "noindex" }] }),
});

function Unsubscribe() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 py-10">
      <p className="font-display text-lg text-foreground">SyncCare Pro</p>
      <UnsubscribeCard />
    </main>
  );
}