# Melky.tech Consulting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Levar o visitante de uma pergunta sobre seu negócio até um contato contextualizado ou uma conversa gratuita de 15 minutos.

**Architecture:** Gerar as duas páginas no roteador Astro atual. Entregar conteúdo e links estáticos, com TypeScript para seleção, promoção e diálogo. Manter o Google como única fonte de disponibilidade.

**Tech Stack:** Astro, MDX, TypeScript, CSS, GitHub Pages, Playwright, axe. Node 24.

**Spec:** [Consultoria A+B aprovada, opção B para os pacotes](../specs/2026-12-14-consultoria-design.md)

## Global Constraints

- Base funcional 7ef44b8. Branch feature/consultoria. PT e EN, tema automático, teclado, movimento reduzido e alvos de 44 px.
- Preservar o portfólio, menu IA Tools, formulário, três credenciais, cinco destaques, oito casos por idioma e 3D sob demanda. Sem checkout, backend, rastreamento ou publicação.
- Campanha até 06/01/2027 inclusive em Goiânia. Os dois pacotes passam a sob consulta. Nenhum dado digitado em URL ou log.
- Usar a configuração Playwright existente com PW_CHANNEL=chrome. Interceptar POST antes de navegar e simular serviços externos. Não enviar mensagens, reservar ou ligar.
- Para cada tarefa, escrever primeiro o teste indicado. Executar o comando da tarefa antes e depois da alteração, confirmar a falha esperada e depois zero falhas. Revisar git diff --check e fazer commit só dos arquivos da tarefa.

## Review Focus

1. O menu mais largo pode sobrepor PT/EN perto do breakpoint. Tarefa 1.
2. O sorteio pode apagar a área escolhida na tradução ou aceitar parâmetros duplicados. Tarefa 2.
3. Uma aba suspensa pode manter a oferta depois da virada. Tarefa 3.
4. O contato pode reutilizar um projeto removido ou dados do formulário. Tarefa 4.
5. Bloqueio de iframe ou troca de largura pode prender o foco no modal. Tarefa 5.

---

## Task 1: Duas rotas de consultoria e navegação

- [ ] Antes de editar, medir a base conforme a tarefa 6, seguindo os perfis de docs/ui-ux-validation.md.

Alterar src/pages/[...path].astro, src/navigation.ts, src/ui.ts, src/style.css e tests/navigation.spec.ts. Criar src/components/Consulting.astro e tests/consulting.spec.ts.

- [ ] Testar “Consultoria e retorno”. Nas duas línguas, clicar no menu a 320, 760, 761, 900 e 1440 px, verificar ausência de sobreposição e retorno a projetos. Em PT usar `await expect(page).toHaveURL(/\/pt\/consultoria\/$/)`. EN usa /en/consulting/. Atualizar contagens de links com teste de destinos.
- [ ] Rodar `npx playwright test navigation consulting --workers=2`. Falha inicial por link ausente.
- [ ] Acrescentar uma entrada por idioma a getStaticPaths com prop consulting: boolean e item nulo. Em url(l) tratar a rota antes do artigo. Gerar título, canonical e alternância PT/EN próprios. Renderizar Consulting({pt: boolean}) com retrato, credenciais compartilhadas, acesso ao portfólio e contato local. Links para outras seções apontam à raiz localizada. Separar inicialização de mapa, relógio e formulário em ui.ts por presença do respectivo elemento.
- [ ] Ajustar breakpoint em CSS e matchMedia juntos conforme largura medida. Conferir 21 páginas no build e repetir os testes. Commit `feat: add bilingual consulting routes`.

## Task 2: Perguntas e diagrama A+B

Criar src/services.ts, src/service-map.ts, src/components/ServiceMap.astro, tests/services.spec.ts. Alterar Consulting.astro, src/pages/[...path].astro, src/language.ts, src/ui.ts e src/style.css.

- [ ] Testar “Oito serviços traduzíveis”. Para cada slug, abrir ?service=slug#services, clicar na área, conferir `await expect(page.locator('[data-service][aria-pressed=true]')).toHaveCount(1)`, pergunta e resposta. Trocar idioma e confirmar o mesmo slug. Com parâmetro inválido ou repetido ignorar a entrada. Sem JS esperar oito descrições legíveis.
- [ ] Executar `npx playwright test services language`. Falha inicial por mapa ausente.
- [ ] Definir services com slug, pt e en, cada tradução com label, question e approach. Usar cloud, migration, security, development, hardware, software, refactoring e teams. Exportar `readService(url: URL): string | null` com lista permitida e `initServices(): void`. Priorizar serviço explícito, senão escolher uma única vez por carregamento. Traduzir pelo slug validado, mantendo a seção, o parâmetro project e a transferência de rascunho existentes.
- [ ] Implementar abertura clara com fotografia e pergunta, preservando os CTAs da home. Na consultoria, rede azul com oito botões, centro M., caminhos SVG decorativos e resposta ao lado ou abaixo. Usar a paleta e fontes da especificação. Manter o foco no botão e anunciar atualização. Não incluir o seletor de protótipos. Validar as 16 perguntas a 320 px. Repetir testes. Commit `feat: connect bilingual questions to service diagram`.

## Task 3: Preços e encerramento automático

Criar src/pricing.ts, src/components/Pricing.astro e tests/pricing.spec.ts. Integrar em Consulting.astro, src/pages/[...path].astro, src/ui.ts e src/style.css.

- [ ] Testar “Virada em Goiânia” com `const end = Date.parse("2027-01-07T03:00:00Z")`. Conferir `expect(prices("pt",end-1)).toEqual(["R$ 190","R$ 540","R$ 1.360"])` e `expect(prices("pt",end)).toEqual(["R$ 350","Sob consulta","Sob consulta"])`. EN antes e depois usa ["US$ 50","US$ 140","US$ 360"] e ["US$ 90","Request a quote","Request a quote"]. Repetir após a virada.
- [ ] Rodar `npx playwright test pricing`. Falha inicial por módulo ausente.
- [ ] Exportar `prices(lang: "pt" | "en", now: number): [string,string,string]` e `initPricing(): void`. HTML estático com valores regulares. Atualizar em conjunto a oferta nas duas aberturas e a tabela de cinco modalidades. Exibir preço anterior riscado só para hora técnica. Manter conversa gratuita e projeto sob consulta. Usar temporizador limitado a 24 h, recalcular em pageshow e visibilitychange.
- [ ] Simular aba aberta com page.clock e retorno de suspensão. Confirmar `await expect(page.locator('[data-offer]:visible')).toHaveCount(0)` após a virada, sem preço riscado nem oferta com JS desativado. Repetir testes. Commit `feat: schedule holiday pricing and quote-only packages`.

## Task 4: Contato adaptativo e contextual

Criar src/components/ContactDock.astro, src/contact-links.ts e tests/channels.spec.ts. Alterar src/pages/[...path].astro, Consulting.astro, Pricing.astro, src/project-context.ts, src/ui.ts e src/style.css.

- [ ] Testar “Contexto removível”. Rolar além da abertura, abrir contato por teclado e conferir `expect(new URL(href).pathname).toBe("/5564992295863")` para WhatsApp. Conferir texto decodificado em PT/EN após selecionar serviço, pacote e caso. Remover referência, digitar texto fictício e verificar que nem o projeto removido nem o rascunho aparecem nos links.
- [ ] Rodar `npx playwright test channels contact context`. Falha inicial por ausência de WhatsApp.
- [ ] Exportar `initContactLinks(): void`. Montar https://wa.me/5564992295863 via URLSearchParams somente com nomes públicos validados, sem preços. Priorizar modalidade escolhida, depois contexto atual de serviço ou projeto. Ler a referência atual do DOM ao abrir. Oferecer tel:+5564992295863 e mailto para contato@melky.tech ou contact@melky.tech. Preservar Web3Forms e o convite atual dos artigos, acrescentando link à consultoria.
- [ ] Usar IntersectionObserver para exibir o botão expansível depois da abertura ou título do artigo, recolher no contato e ocultar durante diálogos. No celular, barra com WhatsApp e ligação, área segura e espaço para foco. Confirmar que o botão não cobre preços ou rodapé. Repetir testes. Commit `feat: add contextual contact channels`.

## Task 5: Reserva gratuita

Criar src/components/Booking.astro, src/booking.ts e tests/booking.spec.ts. Integrar em Consulting.astro, Pricing.astro, src/ui.ts e src/style.css.

- [ ] Testar “Agenda sob demanda”. Interceptar calendar.google.com antes de abrir consultoria. Esperar zero pedidos antes do clique. Em desktop verificar `await expect(page.locator('dialog[open] iframe')).toHaveCount(1)`. Após Escape esperar zero e foco restaurado. Bloquear iframe e conferir alternativa acessível. No celular e sem JS verificar `await expect(link).toHaveAttribute("href","https://calendar.app.google/fiTs7RYDPfx2Pt249")`.
- [ ] Rodar `npx playwright test booking`. Falha inicial por falta do convite.
- [ ] Exportar `initBooking(): void`. Usar links reais com target=_blank e rel=noopener na abertura e conversa gratuita. No desktop interceptar clique simples e abrir um único dialog.showModal() com título, fechar, link alternativo e iframe com URL exata da especificação. Desmontar ao fechar ou mudar para celular e restaurar foco. Não interpretar load como confirmação de reserva.
- [ ] Testar redimensionamento com modal aberto, ausência de reserva nos pacotes pagos e link direto no celular. Repetir testes. Commit `feat: integrate on-demand Google booking`.

## Task 6: Regressão e evidências

Alterar tests/regression.spec.ts e docs/ui-ux-validation.md. Usar a referência de produção da base registrada na tarefa 1.

- [ ] Adicionar caso “Consultoria acessível” para PT/EN, claro/escuro, 320, 390, 768, 1024 e 1440 px. Validar `expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)` e `expect((await new AxeBuilder({page}).analyze()).violations).toEqual([])` na abertura, diagrama, preços, canais e modal simulado.
- [ ] Rodar `npx playwright test regression --workers=2`, registrar falhas e corrigir as causas nos componentes responsáveis. Conferir teclado, toque, zoom 200%, movimento reduzido, modo sem JS, credenciais, currículo, links dos 16 casos e alternativas sem WebGL.
- [ ] Rodar `npm run build` e `npx playwright test --workers=2`. Exigir 21 páginas, suíte verde e zero envios reais. Comparar medianas de três cargas frias em 390 e 1440 px com a base, registrando bytes, LCP, CLS e carregamento tardio de Glass e do calendário. Registrar limitações e capturas. Commit `test: verify bilingual consulting journeys`. Encerrar para revisão local.
