# Melky.tech — auditoria de experiência

14 de dezembro de 2026 · Base 1b66372 · Astro, React e Tailwind CSS

Objetivo: facilitar o contato de quem precisa de software sob medida e o acesso às evidências de experiência de Melky. Esta branch documenta a avaliação, sem mudanças no site.

## Prioridade 1 — remover atrito de navegação e contato

1. **Menu e idioma no celular.** Em 320 px de largura, os cinco links do menu medem 17 px de altura. Em 390 px, medem 20 px e PT/EN medem 22 × 20 e 23 × 20 px. Em src/style.css e src/pages/[...path].astro, ampliar a área clicável para 44 × 44 px como meta de usabilidade. Quando faltar espaço, agrupar os links em um menu acessível com estado expandido e fechamento por Escape. Conferir navegação por Tab, retorno do foco e se o cabeçalho cobre o destino das âncoras. Preservar IA Tools.
2. **Contato.** A borda #96aaca sobre branco tem contraste de aproximadamente 2,36:1. Testar #7486a3 ou outro tom com pelo menos 3:1 no fundo real e foco visível em ambos os temas. Em 390 px, o botão Copiar está a 3,4 px do link e tem a mesma aparência. Separar por pelo menos 8 px, dar contorno e área de toque ao botão e anunciar a cópia em uma região de status. Testar também a quebra de linha em 320 px.
3. **Idioma.** Em /pt/#contato, clicar EN leva ao topo de /en/. Mapear os identificadores bilíngues em src/pages/[...path].astro e src/ui.ts. O destino deve ser /en/#contact, inclusive no caminho inverso. Preservar o slug em estudos de caso. Evitar apagar silenciosamente uma mensagem em edição ao trocar de idioma.

## Prioridade 2 — confiança e conversão

4. **Formulário.** Durante a espera, o botão fica desabilitado mas mantém “Enviar mensagem”. Em src/ui.ts, exibir “Enviando…” e anunciar o estado. Substituir “Use o e-mail ao lado” por um link direto no erro, pois no celular o endereço está acima. Preservar os campos após falha, limpar o status anterior na nova tentativa e restaurar o botão. Validar sucesso, demora e erro por simulação em PT e EN.
5. **Estudos de caso.** Robot Fleet Telemetry termina no GitHub. Quem quer discutir um problema semelhante precisa recorrer ao menu. Adicionar uma ação “Conversar sobre um projeto parecido” direcionada ao contato no idioma atual. Preservar o acesso ao código. Substituir a linha de zero estrelas e forks por informação útil sobre o trabalho, com evidência verificável do repositório. Não inventar métricas.
6. **Credenciais.** Manter as três credenciais próximas à abertura, com os respectivos links individuais. Os selos carregaram em todas as telas iniciais testadas. Verificar as datas nos emissores antes de exibir qualquer afirmação de vigência.

## Verificações

- Chrome, site publicado, altura de 850 px. Início em PT claro 390, PT escuro 320, EN claro 768, EN escuro 1440. Caso Robot Fleet Telemetry em PT claro 390. Sem excesso horizontal nessas amostras. O botão principal alcançou o contato nas quatro páginas iniciais.
- axe-core, regras wcag2a, wcag2aa, wcag21aa e wcag22aa. Nenhuma violação automática nas cinco amostras. Não equivale a conformidade integral. As medidas de toque são metas de projeto.
- Em 390 × 844, resposta de falha simulada no navegador, com bloqueio de POST. A mensagem permaneceu disponível. Nenhum envio ao destinatário.
- UI/UX Pro Max. Consultas de foco, alvos de toque e erros de formulário. As buscas Astro por island hydration e hydration não retornaram correspondência. Nenhuma conclusão de desempenho baseada nessas buscas.
- Ainda sem validação de leitores de tela, dispositivos físicos, entrega de mensagens, métricas de campo ou desempenho da cena 3D. Animação reduzida durante os testes.
