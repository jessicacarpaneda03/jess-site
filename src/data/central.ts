// Central do consultório: liga o protocolo de atendimento ao painel do consultório (/painel),
// que trouxe para este site as funções do antigo SyncCare. Itens com emBreve ainda não foram portados.

export type CentralLink = {
  label: string;
  description: string;
  href: string;
  external?: boolean;
  emBreve?: boolean;
};

export type CentralGroup = {
  title: string;
  description: string;
  links: CentralLink[];
};


export const centralGroups: CentralGroup[] = [
  {
    title: "Dia de atendimento",
    description: "Agenda, pendências e contato com os pacientes, no painel do consultório.",
    links: [
      { label: "Painel do dia", description: "Resumo do dia, consultas e o que precisa de você.", href: "/painel" },
      { label: "Pendências", description: "Pagamentos, notas a emitir, confirmações e cadastros faltando.", href: "/painel" },
      { label: "Agenda e faturamento", description: "Consultas da semana, pagamentos e notas PJ/PF.", href: "/painel/agenda" },
      { label: "Painel de agendas", description: "Google Agenda, Notion e Doctoralia em um só lugar.", href: "#", emBreve: true },
      { label: "WhatsApp", description: "Conversas e sugestões de resposta.", href: "#", emBreve: true },
      { label: "Follow-ups", description: "Mensagens de D1 a D30 prontas para revisar e enviar.", href: "/painel/followups" },
      { label: "Revisões", description: "Pacientes sem consulta há 90 dias e ligações pendentes.", href: "#", emBreve: true },
    ],
  },
  {
    title: "Pacientes e planos",
    description: "Cadastro, histórico e planos de acompanhamento.",
    links: [
      { label: "Pacientes", description: "Tabela de pacientes e ficha de cada um.", href: "/painel/pacientes" },
      { label: "Planos de acompanhamento", description: "Planos, valores e frequência de retorno.", href: "/painel/planos" },
      { label: "Meus modelos", description: "Anamnese, evolução, contratos e mensagens salvas.", href: "/painel/modelos" },
    ],
  },
  {
    title: "Gestão do consultório",
    description: "Dinheiro, relatórios, projetos e divulgação.",
    links: [
      { label: "Financeiro", description: "Entradas, saídas e fluxo de caixa.", href: "/painel/financeiro" },
      { label: "Relatórios", description: "Consultas, notas por mês e exportação.", href: "#", emBreve: true },
      { label: "Projetos", description: "Projetos fora do atendimento e seu resultado.", href: "#", emBreve: true },
      { label: "Marketing e Instagram", description: "Acervo de posts, carrosséis e campanhas.", href: "#", emBreve: true },
      { label: "Sincronizar agenda", description: "Google Agenda, Notion e importação do Doctoralia.", href: "#", emBreve: true },
    ],
  },
  {
    title: "Protocolo e respostas",
    description: "O manual de atendimento e as respostas prontas deste site.",
    links: [
      { label: "Fluxo de atendimento", description: "As etapas do primeiro contato ao pós-consulta.", href: "/#fluxo" },
      { label: "Respostas rápidas", description: "Mensagens prontas para copiar no WhatsApp.", href: "/#respostas-rapidas" },
      { label: "App de respostas WhatsApp", description: "Versão para celular da biblioteca de mensagens.", href: "/whatsapp" },
      { label: "Formulador de respostas", description: "Monta a resposta a partir do contexto do paciente.", href: "/#formulador" },
      { label: "Doctoralia", description: "Respostas públicas, avaliações e temas.", href: "/#doctoralia" },
      { label: "Escalas e anamnese", description: "Escalas, roteiro de anamnese e resumo.", href: "/#anamnese" },
      { label: "Guia de conversão no WhatsApp", description: "Como levar o interessado até a consulta.", href: "/guia-conversao-whatsapp" },
      { label: "Temas que atendo", description: "Páginas de temas de saúde mental.", href: "/temas" },
    ],
  },
];
