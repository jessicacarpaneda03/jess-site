// Textos aprovados de follow-up (D1 a D30), na voz da Dra. Jéssica. Nada é enviado sozinho:
// o painel só prepara a mensagem para ela revisar e mandar pelo WhatsApp.
export const MARCOS = [
  { marco: "D1", dias: 1 },
  { marco: "D3", dias: 3 },
  { marco: "D7", dias: 7 },
  { marco: "D14", dias: 14 },
  { marco: "D30", dias: 30 },
] as const;

export function textoFollowUp(marco: string, nome: string) {
  const oi = `Oi, ${nome}! Aqui é a Dra. Jéssica.`;
  switch (marco) {
    case "D1":
      return `${oi} Passando para saber como você está depois da nossa consulta de ontem. Se surgir alguma dúvida sobre o que combinamos, pode me escrever por aqui.`;
    case "D3":
      return `${oi} Como estão esses primeiros dias depois da consulta? Se tiver qualquer dúvida sobre o plano que combinamos, me conta por aqui.`;
    case "D7":
      return `${oi} Já faz uma semana da nossa consulta. Como você está se sentindo? Se notar algo diferente ou tiver alguma dúvida, me escreve.`;
    case "D14":
      return `${oi} Já são duas semanas desde a nossa consulta. Como você está? Me conta como andam o sono e a rotina.`;
    default:
      return `${oi} Faz um mês da nossa última consulta e queria saber como você está. Se estiver perto do seu retorno, me avisa que combinamos um horário.`;
  }
}
