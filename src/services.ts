export const services = [
  {
    slug: "cloud",
    pt: {
      short: "Cloud",
      label: "Cloud e infraestrutura",
      question: "Sua conta de nuvem cresceu mais que a sua empresa?",
      approach: "Reviso o uso da AWS e dos seus servidores locais para identificar onde cortar custos e o que manter por segurança.",
    },
    en: {
      short: "Cloud",
      label: "Cloud and infrastructure",
      question: "Is your cloud bill growing faster than your business?",
      approach: "I review AWS usage and on-premises servers to find costs you can cut and resources worth keeping.",
    },
  },
  {
    slug: "migration",
    pt: {
      short: "Migração",
      label: "Modernização de sistemas",
      question: "Seu sistema antigo ainda acompanha sua empresa?",
      approach: "Mapeio dependências e planejo uma migração em etapas, começando pela parte que mais trava a operação.",
    },
    en: {
      short: "Migration",
      label: "Legacy migration",
      question: "Can your legacy system keep up?",
      approach: "I map dependencies and plan a phased migration, starting with the biggest operational bottleneck.",
    },
  },
  {
    slug: "security",
    pt: {
      short: "Segurança",
      label: "Segurança digital",
      question: "Se um acesso vazasse hoje, o que ficaria exposto?",
      approach: "Reviso permissões, cópias de segurança e rotinas de recuperação com sua equipe. Juntos, definimos o que proteger primeiro.",
    },
    en: {
      short: "Security",
      label: "Cybersecurity",
      question: "What would a leaked login put at risk?",
      approach: "I review permissions, backups and recovery plans with your team so we can prioritize what to protect.",
    },
  },
  {
    slug: "development",
    pt: {
      short: "Software",
      label: "Desenvolvimento sob medida",
      question: "Qual tarefa sua equipe repete todos os dias?",
      approach: "Desenho integrações e desenvolvo software para que pedidos, planilhas e sistemas troquem dados sem retrabalho.",
    },
    en: {
      short: "Software",
      label: "Custom software",
      question: "What does your team do by hand every day?",
      approach: "I build integrations and custom software so orders, spreadsheets and systems stay in sync without duplicate entry.",
    },
  },
  {
    slug: "hardware",
    pt: {
      short: "Hardware",
      label: "Hardware",
      question: "Trocar os computadores vai resolver a lentidão?",
      approach: "Investigo onde está o gargalo antes de recomendar uma compra, da rede local ao armazenamento.",
    },
    en: {
      short: "Hardware",
      label: "Hardware",
      question: "Will new computers fix the slowdown?",
      approach: "I investigate bottlenecks across your network and storage before recommending new hardware.",
    },
  },
  {
    slug: "software",
    pt: {
      short: "Sistemas",
      label: "Escolha de software",
      question: "Sua empresa precisa de outro sistema?",
      approach: "Comparo o que você já usa com alternativas do mercado, considerando integração, licenças e custo de manutenção.",
    },
    en: {
      short: "Tools",
      label: "Software selection",
      question: "Do you need another software subscription?",
      approach: "I compare your current tools with alternatives, including licensing, integration and maintenance costs.",
    },
  },
  {
    slug: "refactoring",
    pt: {
      short: "Refatoração",
      label: "Refatoração",
      question: "Por que uma mudança pequena leva tanto tempo?",
      approach: "Analiso o código com quem o mantém e proponho melhorias graduais, apoiadas por testes nas partes mais sensíveis.",
    },
    en: {
      short: "Refactoring",
      label: "Refactoring",
      question: "Why do small changes take so long?",
      approach: "I work with maintainers to plan incremental code changes backed by tests in the most sensitive areas.",
    },
  },
  {
    slug: "teams",
    pt: {
      short: "Equipe",
      label: "Apoio a equipes",
      question: "Qual decisão técnica está travando sua equipe?",
      approach: "Facilito revisões de arquitetura e ajudo a equipe a comparar alternativas e registrar as razões de cada escolha.",
    },
    en: {
      short: "Team",
      label: "Team support",
      question: "Which technical decision is holding your team back?",
      approach: "I lead architecture reviews and help teams compare options and document their decisions.",
    },
  },
];

export function readService(url: URL): string | null {
  const values = url.searchParams.getAll("service");
  return values.length === 1 && services.some(s => s.slug === values[0]) ? values[0] : null;
}
