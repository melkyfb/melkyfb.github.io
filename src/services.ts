export const services = [
  {
    slug: "cloud",
    pt: {
      short: "Cloud",
      label: "Cloud e infraestrutura",
      question: "Sua conta de nuvem cresceu mais que a sua empresa?",
      approach: "Eu olho sua AWS e seus servidores locais. Eu separo o que dá para cortar do que precisa ficar por segurança.",
    },
    en: {
      short: "Cloud",
      label: "Cloud and infrastructure",
      question: "Is your cloud bill growing faster than your business?",
      approach: "I look at your AWS and local servers. I separate what you can cut from what you need to keep for security.",
    },
  },
  {
    slug: "migration",
    pt: {
      short: "Migração",
      label: "Modernização de sistemas",
      question: "Seu sistema antigo ainda acompanha sua empresa?",
      approach: "Eu mapeio as dependências e planejo a migração em etapas. Começo pela parte que mais trava sua operação.",
    },
    en: {
      short: "Migration",
      label: "Legacy migration",
      question: "Can your legacy system keep up?",
      approach: "I map the dependencies and plan the migration in steps. I start with the part that blocks your work the most.",
    },
  },
  {
    slug: "security",
    pt: {
      short: "Segurança",
      label: "Segurança digital",
      question: "Se um acesso vazasse hoje, o que ficaria exposto?",
      approach: "Eu olho permissões, backup e recuperação com sua equipe. A gente define o que proteger primeiro.",
    },
    en: {
      short: "Security",
      label: "Cybersecurity",
      question: "What would a leaked login put at risk?",
      approach: "I look at permissions, backups and recovery with your team. We decide what to protect first.",
    },
  },
  {
    slug: "development",
    pt: {
      short: "Software",
      label: "Desenvolvimento sob medida",
      question: "Qual tarefa sua equipe repete todos os dias?",
      approach: "Eu conecto pedidos, planilhas e sistemas. A ideia é simples: digitar uma vez só.",
    },
    en: {
      short: "Software",
      label: "Custom software",
      question: "What does your team do by hand every day?",
      approach: "I connect orders, spreadsheets and systems. The goal is simple. Type it once.",
    },
  },
  {
    slug: "hardware",
    pt: {
      short: "Hardware",
      label: "Hardware",
      question: "Trocar os computadores vai resolver a lentidão?",
      approach: "Eu procuro o gargalo antes de falar em compra. Olho rede local, disco e o uso real da máquina.",
    },
    en: {
      short: "Hardware",
      label: "Hardware",
      question: "Will new computers fix the slowdown?",
      approach: "I look for the bottleneck before I talk about buying hardware. I check the local network, storage and real use.",
    },
  },
  {
    slug: "software",
    pt: {
      short: "Sistemas",
      label: "Escolha de software",
      question: "Sua empresa precisa de outro sistema?",
      approach: "Eu comparo o que você já usa com outras opções. Olho integração, licença e custo para manter.",
    },
    en: {
      short: "Tools",
      label: "Software selection",
      question: "Do you need another software subscription?",
      approach: "I compare what you already use with other options. I check integration, licenses and maintenance cost.",
    },
  },
  {
    slug: "refactoring",
    pt: {
      short: "Refatoração",
      label: "Refatoração",
      question: "Por que uma mudança pequena leva tanto tempo?",
      approach: "Eu olho o código com quem mantém ele. Proponho mudanças pequenas, com teste nas partes sensíveis.",
    },
    en: {
      short: "Refactoring",
      label: "Refactoring",
      question: "Why do small changes take so long?",
      approach: "I look at the code with the people who maintain it. I propose small changes, with tests in the sensitive parts.",
    },
  },
  {
    slug: "teams",
    pt: {
      short: "Equipe",
      label: "Apoio a equipes",
      question: "Qual decisão técnica está travando sua equipe?",
      approach: "Eu ajudo sua equipe a comparar opções e registrar por que escolheu cada uma.",
    },
    en: {
      short: "Team",
      label: "Team support",
      question: "Which technical decision is holding your team back?",
      approach: "I help your team compare options and write down why you chose each one.",
    },
  },
];

export function readService(url: URL): string | null {
  const values = url.searchParams.getAll("service");
  return values.length === 1 && services.some(s => s.slug === values[0]) ? values[0] : null;
}
