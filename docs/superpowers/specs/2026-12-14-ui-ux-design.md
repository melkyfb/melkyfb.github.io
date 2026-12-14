# Melky.tech · Evolução da experiência

14 de dezembro de 2026 · Direção visual D aprovada · Branch audit/ui-ux-pro-max · Auditoria em docs/ui-ux-audit.md

## Objetivo e limites

Um visitante deve conseguir descobrir uma solução, avaliar o trabalho de Melky e iniciar uma conversa mesmo com uma mão no celular, por teclado ou ao alternar o idioma. Manter a abertura comercial, retrato, azul, identidade, cinco destaques na ordem atual, páginas antigas, tema automático, PT e EN, links da AWS e CompTIA e cena 3D. Preservar Astro estático, React sob demanda, MDX, GitHub Pages e Web3Forms. Sem novo backend, rastreamento, reformulação da marca, alteração de destinatários ou publicação nesta etapa.

## Abordagens

A escolha estratégica foi D, evolução com prévias antes da implementação. Correções isoladas deixariam o caminho dos casos ao contato incompleto. Uma reformulação completa mudaria decisões visuais já aprovadas. A evolução incremental permite validar cada fluxo. A opção D combina menu em tela cheia, convite e formulário contextualizado da direção 2 com diagramas e decisões técnicas da direção 3. O e-mail direto continua disponível. As alternativas abaixo documentam a comparação. As pranchas são ilustrações de estados independentes, em português. Dados digitados são fictícios.

1. **Direta.** Menu que expande abaixo do cabeçalho, resumo técnico no texto, convite simples após o caso e formulário com botão principal. Poucas mudanças, mas o menu aberto desloca o conteúdo.
2. **Consultiva, recomendada.** Menu móvel em tela cheia. Problema e decisão técnica seguidos de um convite em azul. No contato, uma linha removível identifica o projeto de origem. Mais contexto para iniciar a conversa, com um controle adicional para remover a referência.
3. **Técnica.** Menu em painel inferior, fluxo da arquitetura legível como texto e convite discreto após o diagrama. E-mail direto primeiro e formulário logo depois. Dá mais espaço à engenharia, mas exige atenção à altura útil em telas pequenas.

## Comportamento comum e escolhas propostas

- Navegação. Manter barra horizontal onde couber. Até 760 px usar um botão Menu com estado expandido, rótulo local e foco visível. Manter Projetos, Experiência, Sobre, Contato e IA Tools, além de PT e EN. Para a opção D, assim como nas opções 2 e 3, painel modal com rolagem própria, foco contido, fundo inerte e retorno ao botão ao fechar. Na opção 1 usar expansão no fluxo sem prender foco. Em todas, Escape fecha, selecionar seção fecha e leva foco ao título visível. Ao voltar ao desktop limpar travas. Incluir atalho para o conteúdo e respeitar a altura real do cabeçalho.
- Idioma. Trocar PT/EN preserva a seção correspondente, inclusive quando alcançada por rolagem, ou o mesmo slug no caso. Exemplo /pt/#contato para /en/#contact. Se o formulário tiver conteúdo, propor transferência de nome, e-mail e mensagem via sessionStorage somente nessa aba, com remoção imediata após leitura e expiração de cinco minutos. Não incluir dados pessoais em URL, logs ou analytics. Se indisponível, avisar antes de descartar e oferecer permanecer. Bloquear a troca durante o envio. Estes limites são recomendações.
- Contato. Manter contato@melky.tech e contact@melky.tech. Separar link e botão Copiar por pelo menos 8 px. Confirmar cópia em região de status e oferecer seleção manual se a API falhar. Campos com rótulos visíveis, mensagens associadas ao campo, foco no primeiro erro, bordas e foco com contraste mínimo de 3:1, texto normal 4,5:1. Meta de toque de 44 × 44 px para controles isolados. Permitir quebra do e-mail.
- Envio. No máximo uma solicitação em curso, botão desativado e texto Enviando… anunciado. Proponho limite de 15 s. Limpar avisos antigos ao tentar novamente. Em falha de rede, rejeição ou demora, conservar valores e oferecer nova tentativa e link direto de e-mail. Limpar campos e anunciar sucesso só com confirmação do serviço. Sem chave, explicar que a ação abre o aplicativo de e-mail. Minha recomendação é abrir mailto apenas com o destinatário, preservar o rascunho e oferecer Copiar mensagem por ação explícita, sem inserir nome, e-mail ou texto na URL. Nunca anunciar entrega nesse caminho. Testar com respostas simuladas.
- Casos. Expor uma decisão sustentada pelo repositório em vez de zeros de estrelas e forks. Preservar GitHub. Encerrar com Conversar sobre um projeto parecido, apontando ao contato no idioma ativo. Na combinação aprovada, usar parâmetro de projeto validado contra os slugs MDX, descartar desconhecidos e preservar o parâmetro na troca de idioma. Mostrar referência removível, enviada em campo separado sem substituir o texto. Acesso direto sem referência. Nenhum resultado comercial inventado.
- Credenciais. Manter os três links públicos individuais na abertura, nome acessível por certificação, dimensões reservadas e texto disponível se a imagem falhar. Sem alegação de vigência sem verificação do emissor.
- Desempenho. Comparar a mesma versão de produção antes e depois, mediana de três execuções por perfil, cache frio. Registrar LCP, CLS, bytes iniciais e momento de carregamento do 3D. Metas de laboratório propostas de LCP até 2,5 s e CLS até 0,1. Investigar piora antes de publicar. Preservar o 3D em quatro núcleos com WebGL2, movimento reduzido sem interpolação, controles equivalentes sem WebGL e renderização sob demanda. Não inferir métricas de campo.

## Aceitação e sequência

Após aprovação, planejar navegação e idioma, contato, casos e certificações, desempenho e regressão. Verificar início e casos em 320, 390, 768, 1024 e 1440 px, PT/EN, claro/escuro. Sem estouro horizontal, foco oculto ou perda de mensagem. Testar teclado, toque, Escape, voltar do navegador, zoom 200%, leitor de tela, axe, redução de movimento, bloqueio de armazenamento e falhas simuladas de envio. Registrar indisponibilidade de dispositivos físicos e leitores se necessário. Verificar build, links e capturas antes de abrir PR. A escolha de componentes, organização interna e ferramentas de teste cabe a quem implementar.

Próxima etapa: revisão do plano técnico e escolha do modo de execução.
