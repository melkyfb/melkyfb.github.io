# Melky.tech — Experiência consultiva e técnica · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Levar o visitante de um problema técnico a uma conversa contextualizada, com navegação acessível e sem perder o rascunho.

**Architecture:** Astro gera as duas línguas e os diagramas a partir do MDX. Módulos TypeScript pequenos progressivamente aprimoram navegação, idioma e formulário. A ilha React de competências continua independente.

**Tech Stack:** Node 24, Astro, TypeScript, Tailwind CSS, React Three Fiber, Web3Forms, GitHub Pages. Playwright e axe-core apenas para testes.

**Spec:** [Especificação aprovada na opção D](../specs/2026-12-14-ui-ux-design.md) · [Auditoria](../../ui-ux-audit.md). Base funcional 1b66372. Branch audit/ui-ux-pro-max.

## Global Constraints

- Preservar abertura, foto, tema automático, cinco destaques na ordem atual, oito casos por idioma incluindo os três antigos, IA Tools, três credenciais individuais e 3D sob demanda. Sem backend, rastreamento, troca de destinatário ou publicação automática nesta etapa.
- Menu modal azul até 760 px. Controles isolados com área de pelo menos 44 × 44 px. Texto normal 4,5:1, bordas de controles e foco 3:1. Espaço de pelo menos 8 px entre copiar e e-mail.
- PT e EN completos. Nenhum dado pessoal em parâmetros, telemetria ou logs. Nome, e-mail e mensagem ficam na aba apenas durante a troca de idioma, por até cinco minutos. Não armazenar a chave do formulário.
- Um envio por vez, limite de 15 segundos. Interceptar todo POST nos testes antes de navegar. Usar respostas simuladas, inclusive em falhas.
- As decisões técnicas e a redação adicional abaixo são propostas do plano. A combinação visual D foi escolhida pelo usuário.

## Review Focus

1. Menu aberto ao passar de 760 a 761 px pode deixar a página bloqueada. Tarefa 1.
2. Armazenamento negado ou vencido pode apagar ou restaurar texto indevido. Tarefa 3.
3. Envio lento, duplo clique ou resposta inválida pode produzir falsa confirmação. Tarefa 2.
4. Referência desconhecida ou removida pode reaparecer no idioma seguinte. Tarefa 5.
5. Dispositivo com quatro núcleos, movimento reduzido ou WebGL bloqueado pode perder acesso às camadas. Tarefa 6.

## Mapa de responsabilidades

Na raiz do repositório, `src/pages/[...path].astro` continua dono de rotas, tradução e composição. `src/ui.ts` inicializa comportamentos comuns antes do teste de existência de .hero, inclusive nos casos. Manter efeitos, relógio e mapa independentes. `src/style.css` concentra estilos compartilhados. Novos módulos em src e testes em tests são discriminados abaixo. Não alterar dist ou src/repos.json manualmente.

## Sequência de execução

Nos trechos de teste, `page`, `expect` e `test` vêm do Playwright. Cada arquivo inicia na rota indicada. Executar os comandos na raiz, com servidor novo por rodada. Cada tarefa termina com revisão do diff e um commit próprio.

### 1. Menu consultivo e foco

**Arquivos:** package.json, package-lock.json, .gitignore, playwright.config.ts, tests/navigation.spec.ts, src/pages/[...path].astro, src/ui.ts, src/navigation.ts e src/style.css.

**Interface:** `initNavigation(): void` atende início e artigos. Manter os links comuns no HTML sem JS.

- [ ] Registrar a linha de base da tarefa 6 antes da primeira alteração. Instalar `npm install -D @playwright/test @axe-core/playwright` e `npx playwright install chromium`. Configurar baseURL http://127.0.0.1:4321 e webServer com `npm run build && npx astro preview --host 127.0.0.1 --port 4321`, timeout 180 s. Bloquear service workers. Ignorar test-results/ e playwright-report/.
- [ ] Em /pt/, escrever o teste a seguir. Repetir em /en/ e num caso. Abrir por teclado, percorrer Tab e Shift+Tab, selecionar Contato e conferir foco no título abaixo do cabeçalho.

```ts
await page.setViewportSize({width:760,height:844})
const trigger = page.getByRole('button',{name:'Menu',exact:true})
await trigger.click()
await expect(page.getByRole('dialog')).toBeVisible()
await page.keyboard.press('Escape')
await expect(trigger).toBeFocused()
await trigger.click()
await page.setViewportSize({width:761,height:844})
await expect(page.getByRole('dialog')).toHaveCount(0)
await expect(page.locator('body')).not.toHaveCSS('overflow','hidden')
```

- [ ] Rodar `npx playwright test navigation.spec.ts`. Esperar falha pela ausência do botão.
- [ ] Usar dialog.showModal(), botão Fechar/Close, aria-expanded e aria-controls. Reutilizar os destinos da barra, incluindo IA Tools e idiomas. Encerrar ao selecionar, apertar Escape ou sair do breakpoint. Restaurar o foco ao gatilho no cancelamento e ao destino em navegação. Em desktop preservar links horizontais e liberar rolagem. Manter atalho de teclado ao conteúdo e medir o cabeçalho com ResizeObserver para atualizar scroll-padding-top.
- [ ] Repetir o teste. Conferir alvos e foco a 320 px e zoom 200%. Commit `feat: make mobile navigation accessible`.

### 2. Contato legível e envio confiável

**Arquivos:** src/pages/[...path].astro, src/style.css, src/ui.ts, src/contact.ts, tests/contact.spec.ts.

**Interface:** `initContact(form: HTMLFormElement): void`. Usar `form[aria-busy=true]` como sinal único para a tarefa 3. Referência opcional em input oculto project, lido pelo FormData na tarefa 5.

- [ ] Em /pt/#contato e /en/#contact, preencher nome, e-mail e mensagem fictícios. Definir a chave de teste no DOM em vez de usar uma chave real. Interceptar o endpoint com page.route e contar solicitações. Nomear o teste “falha preserva rascunho”. Na resposta pendente verificar:

```ts
await expect(page.locator('form')).toHaveAttribute('aria-busy','true')
await expect(page.locator('form button[type=submit]')).toBeDisabled()
await expect(page.locator('form output')).toContainText(/Enviando|Sending/)
await page.locator('form').evaluate((f:HTMLFormElement)=>f.requestSubmit())
expect(requests).toBe(1)
```

- [ ] Simular HTTP 500, JSON inválido, success false, rede interrompida e atraso acima de 15 s. Em cada caso verificar `await expect(page.locator('textarea')).toHaveValue('Teste local')`, link mailto correto e botão habilitado. Na nova tentativa confirmar status antigo limpo. Em 200 com success true esperar campos vazios e anúncio de confirmação.
- [ ] Rodar `npx playwright test contact.spec.ts`. Esperar falha em aria-busy. Mover os handlers atuais de cópia e envio para contact.ts, removendo duplicação. Selecionar explicitamente o submit. Usar AbortController e finally. Validar por campo com aria-invalid, aria-describedby e foco no primeiro inválido. No timeout informar que não houve confirmação.
- [ ] Manter contato@melky.tech e contact@melky.tech, Web3Forms e botcheck. Bordas com contraste medido, copiar com contorno e anúncio independente. Sem permissão de cópia, apresentar texto selecionável. Sem chave, abrir só mailto do destinatário e permitir copiar a mensagem sem limpar campos. Testar ausência de query no mailto e de anúncio de sucesso.
- [ ] Repetir a suíte de contato em ambos os temas. Confirmar 8 px livres entre os controles e quebra em 320 px. Commit `fix: preserve contact drafts and expose submission feedback`.
### 3. Troca de idioma com continuidade

**Arquivos:** src/language.ts, src/ui.ts, src/pages/[...path].astro e tests/language.spec.ts.

**Interface:** `initLanguage(form: HTMLFormElement | null): void`. Usar os href localizados já gerados por url(l). Consumir aria-busy da tarefa 2. Reservar o parâmetro project para a tarefa 5.

- [ ] Criar o teste “troca de idioma preserva seção e rascunho” em /pt/#contato com largura de 1440 px. Marcar os links de destino com hreflang. Verificar também caminho inverso, rolagem manual e slug de caso.

```ts
await page.fill('textarea','Minha mensagem')
await page.locator('a[hreflang=en]:visible').click()
await expect(page).toHaveURL(/\/en\/#contact$/)
await expect(page.locator('textarea')).toHaveValue('Minha mensagem')
expect(await page.evaluate(()=>sessionStorage.getItem('melky:handoff'))).toBeNull()
expect(page.url()).not.toContain('Minha')
```

- [ ] Rodar `npx playwright test language.spec.ts`. Esperar retorno indevido ao topo. Mapear projetos/projects, competencias/skills, experiencia/experience, sobre/about, formacao/education, contato/contact, top/top e adicionar certificacoes/certifications. Priorizar a seção visível ao clicar, considerando cabeçalho e fim do documento. Preservar a página do projeto usando o href original nos artigos.
- [ ] Transferir apenas campos não vazios na troca explícita na mesma aba. Validar idioma alvo e idade menor que 300000 ms, apagar ao consumir ou detectar conteúdo inválido. Se a gravação falhar, oferecer ficar ou descartar. Durante envio bloquear e explicar. Garantir que o menu móvel use o mesmo fluxo.
- [ ] Testar armazenamento bloqueado com confirmação cancelada, JSON corrompido, expiração em 300000 ms, navegação de volta e tentativa durante envio. Confirmar `await expect(page).toHaveURL(/\/pt\/#contato$/)` quando o visitante escolher ficar. Repetir a suíte. Commit `feat: preserve section and form context on language change`.

### 4. Estudos de caso técnicos e credenciais

**Arquivos:** src/projects/pt/*.mdx, src/projects/en/*.mdx, src/components/CaseFlow.astro, src/pages/[...path].astro, src/style.css e tests/cases.spec.ts.

**Interface:** metadado MDX `flow?: string[]` com termos localizados em ordem de execução. CaseFlow recebe `steps: string[]` e `title: string`. Sem etapas verificáveis, manter descrição em texto. Diagramas são HTML estático.

- [ ] Em /pt/projetos/robot-fleet-telemetry/, escrever “diagrama legível e fonte preservada”. Testar os cinco destaques nos dois idiomas e verificar acesso aos três casos antigos.

```ts
await expect(page.locator('article ol[data-flow] li')).toHaveText(
  ['Robôs','AWS IoT Core','SQS','Lambda','DynamoDB'])
await expect(page.locator('article')).not.toContainText('0 forks')
await expect(page.locator('article a[href*="github.com/melkyfb/"]')).toHaveCount(1)
```

- [ ] Rodar `npx playwright test cases.spec.ts`. Esperar ausência da lista. Conferir as decisões com o código de cada repositório e registrar a fonte no MDX em comentário. Escrever problema, fluxo e decisão com sua consequência. Colabora deve distinguir edição em tempo real de processamento; Hermes deve mostrar serviços paralelos sem inventar uma sequência. Para fluxos paralelos, usar duas listas identificadas ou texto quando for mais claro. Job Hunter deve refletir o código, pois o README descreve outra ferramenta. Em Awesome Download Manager explicar o controle de banda sem prometer velocidade.
- [ ] Gerar lista ordenada com conectores decorativos ocultos a leitores de tela, empilhada em telas pequenas. Remover estrelas e forks zerados sem apagar metadados úteis. Preservar o botão GitHub e a ordem dos projetos.
- [ ] Verificar `await expect(page.locator('.badges a')).toHaveCount(3)`. Comparar os href individuais com a base aprovada, bloquear imagens da Credly e garantir nome acessível, dimensões reservadas e links visíveis. Não declarar validade sem confirmação.
- [ ] Repetir os testes. Commit `feat: explain engineering decisions with accessible case flows`.

### 5. Do caso ao contato consultivo

**Arquivos:** src/pages/[...path].astro, src/contact.ts, src/language.ts, src/style.css e tests/context.spec.ts.

**Interface:** `readProject(url: URL, catalog: ReadonlyMap<string,string>): string | null` em src/project-context.ts. O catálogo usa os oito pares slug/nome do idioma, antes do filtro de destaques. O parâmetro contém somente o slug. O campo enviado project contém o slug validado.

- [ ] Em cada idioma, simular entrada pelo convite após o diagrama. Em português, iniciar em /pt/projetos/robot-fleet-telemetry/. Confirmar:

```ts
await page.getByRole('link',{name:'Conversar sobre um projeto parecido'}).click()
await expect(page).toHaveURL(/\/pt\/\?project=robot-fleet-telemetry#contato$/)
await expect(page.locator('input[name=project]')).toHaveValue('robot-fleet-telemetry')
await page.fill('textarea','Minha dúvida')
await page.getByRole('button',{name:'Remover projeto'}).click()
await expect(page.locator('input[name=project]')).toHaveCount(0)
await expect(page.locator('textarea')).toHaveValue('Minha dúvida')
```

- [ ] Rodar `npx playwright test context.spec.ts`. Esperar convite ausente. Adicionar bloco azul “Tem um desafio parecido?” e “Conversar sobre um projeto parecido”. Em EN usar “Facing a similar challenge?” e “Discuss a similar project”. Preservar GitHub e navegação de retorno.
- [ ] Usar catálogo serializado pelo Astro, nunca HTML arbitrário. Exibir nome removível junto ao formulário. Ignorar slug desconhecido ou repetido. Propagar só parâmetro válido ao trocar PT/EN. Remover referência e parâmetro via history.replaceState ao dispensar ou após sucesso. Em falha, preservar ambos.
- [ ] Repetir em caso antigo, link direto sem projeto e slug desconhecido. Verificar que a referência removida permanece ausente após trocar idioma, o POST simulado contém apenas o slug válido quando selecionado e o botão Voltar retorna ao caso. Commit `feat: carry an optional case reference into contact`.

### 6. Regressão, acessibilidade e desempenho

**Arquivos:** tests/regression.spec.ts e docs/ui-ux-validation.md. Alterar src/Stack.tsx ou src/Glass.tsx apenas se medições apontarem regressão.

- [ ] Na base 1b66372 e no último commit de implementação, executar o mesmo build e servir dist localmente. Registrar versão do Chrome e perfis de rede e CPU. Executar três medições frias por perfil móvel e desktop. Registrar medianas LCP e CLS, bytes iniciais e momento do pedido do módulo Glass em relação à aproximação da seção. Metas de laboratório LCP ≤ 2,5 s e CLS ≤ 0,1. Se houver piora, isolar a alteração responsável e testar a correção antes do PR.
- [ ] Automatizar PT e EN em modo claro e escuro nas larguras 320, 390, 768, 1024 e 1440. Capturar abertura, menu aberto, contato com erro e estudo de caso. Executar axe nas telas e estados abertos. Incluir o seguinte teste por rota:

```ts
expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
expect((await new AxeBuilder({page}).analyze()).violations).toEqual([])
```

- [ ] Em contexto com quatro processadores lógicos simulados e WebGL2 disponível, rolar até competências e executar `await expect(page.locator('.view canvas')).toBeVisible()`. Repetir com movimento reduzido, sem interpolação. Desativar WebGL2 e abrir cada uma das quatro linhas por teclado. Confirmar conteúdo e link correspondente. Se houver falha, reproduzir antes de editar.
- [ ] Executar `npm run build` e `npx playwright test`. Esperar 19 páginas na base atual, todos os testes aprovados e zero requisições reais de formulário. Conferir foco, toque, zoom, modo reduzido e leitor de tela manualmente. Separar testes emulados e físicos. Registrar pendências sem declarar conformidade integral.
- [ ] Registrar evidências, resultados e eventuais limitações em docs/ui-ux-validation.md. Executar `git diff --check`. Commit `test: cover bilingual portfolio journeys and rendering fallbacks`. Encerrar para revisão, sem merge ou publicação.

## Próxima decisão

O plano cobre a direção visual D. Revisar o escopo e escolher execução nativa ou por subagentes antes de iniciar. Nenhuma tarefa acima foi executada nesta fase.
