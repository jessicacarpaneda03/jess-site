import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import GuiaConversaoWhatsapp from "./pages/GuiaConversaoWhatsapp.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import OAuthConsent from "./pages/OAuthConsent.tsx";
import ValidacaoMcp from "./pages/ValidacaoMcp.tsx";
import AuditoriaTemplates from "./pages/AuditoriaTemplates.tsx";
import WhatsappApp from "./pages/WhatsappApp.tsx";
import Tema from "./pages/Tema.tsx";
import Temas from "./pages/Temas.tsx";
import Central from "./pages/Central.tsx";
import PainelLayout from "./painel/PainelLayout.tsx";
import Resumo from "./painel/pages/Resumo.tsx";
import Agenda from "./painel/pages/Agenda.tsx";
import Pacientes from "./painel/pages/Pacientes.tsx";
import FollowUps from "./painel/pages/FollowUps.tsx";
import Financeiro from "./painel/pages/Financeiro.tsx";
import Planos from "./painel/pages/Planos.tsx";
import Modelos from "./painel/pages/Modelos.tsx";
import Acessos from "./painel/pages/Acessos.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/guia-conversao-whatsapp" element={<GuiaConversaoWhatsapp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
          <Route path="/validacao-mcp" element={<ValidacaoMcp />} />
          <Route path="/auditoria-templates" element={<AuditoriaTemplates />} />
          <Route path="/whatsapp" element={<WhatsappApp />} />
          <Route path="/temas" element={<Temas />} />
          <Route path="/tema/:slug" element={<Tema />} />
          <Route path="/central" element={<Central />} />
          <Route path="/painel" element={<PainelLayout />}>
            <Route index element={<Resumo />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="pacientes" element={<Pacientes />} />
            <Route path="followups" element={<FollowUps />} />
            <Route path="financeiro" element={<Financeiro />} />
            <Route path="planos" element={<Planos />} />
            <Route path="modelos" element={<Modelos />} />
            <Route path="acessos" element={<Acessos />} />
          </Route>
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
