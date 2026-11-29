import { useCallback, useEffect, useState } from "react";
import { listarEventosGoogle } from "@/lib/server-fns";

// Lê a Google Agenda conectada automaticamente para o intervalo pedido.
export default function useEventosGoogle(inicio, fim) {
  const chaveInicio = inicio ? new Date(inicio).toISOString() : "";
  const chaveFim = fim ? new Date(fim).toISOString() : "";

  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    if (!chaveInicio || !chaveFim) return;
    setCarregando(true);
    try {
      const res = await listarEventosGoogle({ data: { inicio: chaveInicio, fim: chaveFim } });
      setEventos(res?.eventos || []);
      setErro(null);
    } catch (err) {
      setEventos([]);
      setErro(err);
    } finally {
      setCarregando(false);
    }
  }, [chaveInicio, chaveFim]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { eventos, carregando, erro, recarregar: carregar };
}