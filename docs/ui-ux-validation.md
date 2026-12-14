# Validação da consultoria em 14 de dezembro de 2026

## Cobertura

O build Astro gerou 21 páginas. A verificação sem JavaScript percorreu 314 links internos nas 20 páginas localizadas, incluindo os 16 casos. Conferiu destinos, âncoras e PDFs, inclusive o currículo. Os testes das três credenciais conferem os endereços e os textos quando as imagens externas falham.

A regressão cobre português e inglês, temas claro e escuro, larguras de 320, 390, 768, 1024 e 1440 px e movimento reduzido. Cada estado tem uma captura PNG em `test-results`, análise com axe, verificação de largura e medição de links, botões e controles de expansão visíveis (mínimo de 44 × 44 px).

- 72 capturas do portfólio incluem abertura, erro de validação, caso Colabora e menu aberto até 960 px.
- 88 capturas da consultoria incluem abertura, diagrama com cloud selecionada, preços, canais no contato e diálogo da agenda em 1024 e 1440 px. Nas larguras menores, o teste abre a alternativa simulada em outra aba.
- A primeira execução apontou a barra flutuante fora de uma região de referência e duas regiões principais sem nomes distintos na simulação do calendário. A barra recebeu uma região nomeada e o documento simulado ganhou um nome para a região principal.

## Interação e limitações

- O menu foi verificado antes e depois da abertura, incluindo 960 e 961 px. Os testes comparam cada par de controles nos dois eixos. A abertura foi revista também em larguras de 961 a 1920 px.
- Com zoom de 200% no Chrome, foram conferidos menu, acesso ao contato por teclado, foco e largura no início, na consultoria e no caso Robot Fleet Telemetry nos dois idiomas. O toque foi emulado a 390 px. Aparelho físico e leitor de tela continuam pendentes.
- A suíte cobre referências e rascunhos, preços na virada e ao voltar à aba, alternativas sem JavaScript, WebGL2 com e sem movimento reduzido e navegação nas quatro camadas por teclado quando WebGL2 está indisponível.
- Os testes simulam ou bloqueiam os envios e a agenda. O iframe só é solicitado após ativar a reserva no desktop e é removido ao fechar. Com o iframe bloqueado, o link alternativo permanece acessível. Escape fecha o diálogo nos controles da página. Dentro do iframe de outra origem, o Google recebe a tecla. Use Shift+Tab até o link alternativo e depois Escape. Não houve envio real ou reserva. A verificação automatizada não abrange o conteúdo real do Google nem certifica conformidade integral.

## Desempenho local

Medianas de três cargas frias por perfil e versão de `/pt/` em Chrome 158.0.8127.108. Servidor HTTP local sobre `dist`, contexto novo e cache desativado a cada carga, 40 ms de latência, 2 MB/s de download e 1 MB/s de upload. Janela de 3,6 s após DOMContentLoaded para LCP, soma dos deslocamentos sem interação recente (CLS) e soma de encodedDataLength.

| Versão | Janela | CPU | LCP (ms) | CLS | Bytes iniciais |
| --- | --- | --- | ---: | ---: | ---: |
| 7ef44b8 | 390 × 844 | 2× mais lenta | 592 | 0,00102 | 971641 |
| Consultoria | 390 × 844 | 2× mais lenta | 548 | 0,04923 | 940563 |
| 7ef44b8 | 1440 × 900 | normal | 356 | 0,00227 | 971641 |
| Consultoria | 1440 × 900 | normal | 344 | 0,00601 | 940563 |

O peso inicial caiu 31.078 bytes nos dois perfis. O CLS aumentou, sobretudo em 390 px, e continuou abaixo de 0,1 nas medianas. O LCP variou entre cargas e os textos da abertura são sorteados. A amostra pequena limita conclusões sobre velocidade. Nas 12 cargas, Glass só foi solicitado após rolar até as competências, dentro dos 1,8 s seguintes.

## Reprodução

Com Node 24 e Chrome, execute `npm ci`, `npm run build` e `npx playwright test --workers=2` com `PW_CHANNEL=chrome` e a porta 4321 livre. A rodada local com prévia isolada na porta 4578 passou nos 122 testes em 4,8 minutos, sem violações nas 160 análises com axe.

---

# Histórico da validação do portfólio em 14 de dezembro de 2026

## Cobertura

O build Astro gerou 19 páginas. A verificação interna percorreu 214 links. Os testes de contato interceptaram os POST antes da navegação e simularam as respostas. Nenhum formulário foi enviado ao serviço real.

A matriz de regressão usa PT e EN, temas claro e escuro e larguras de 320, 390, 768, 1024 e 1440 px. Cada combinação verifica início, erro de validação no contato e artigo Colabora. As duas larguras móveis incluem o menu aberto. As 68 capturas ficam no diretório de resultados do Playwright em cada execução. Cada estado passa por axe e verificações de rolagem horizontal e dimensões de links, botões e controles de expansão visíveis.

As primeiras medições encontraram controles entre 20 e 40 px de altura, incluindo mapa, links sociais, currículo e retorno ao topo. O CSS agora reserva 44 px e separa a referência do projeto do campo de nome por 12 px.

## Interação

- O Chrome com zoom de página de 200% em perfil isolado apresentou 632 px úteis e DPR 2 em uma janela de 1280 px. No início e no caso Robot Fleet Telemetry em PT e EN, Menu e Contato por teclado levaram o foco ao título abaixo do cabeçalho sem rolagem horizontal.
- Com quatro processadores lógicos simulados, o canvas WebGL2 apareceu com e sem redução de movimento. O teste abre a primeira camada. A revisão de Glass confirma atribuição direta da posição no modo reduzido. Não houve medição quadro a quadro.
- Sem WebGL2, o teste espera a hidratação do componente, abre as quatro camadas por teclado e confere tecnologia e destino de cada link.
- O toque foi emulado. Permanecem pendentes os testes com aparelho físico e leitor de tela. A análise automatizada não certifica conformidade integral.

## Desempenho local

Chrome 158.0.8127.108, página /pt/ servida de dist em HTTP local, cache desativado, três contextos novos por perfil e versão. Rede com 40 ms de latência, 2 MB/s de download e 1 MB/s de upload. A janela inicial termina 3,6 s após DOMContentLoaded. Os bytes são a soma de encodedDataLength registrada pelo Chrome. O CLS soma deslocamentos sem interação recente nessa janela. A tabela apresenta medianas.

| Versão | Janela | CPU | LCP (ms) | CLS | Bytes iniciais |
| --- | --- | --- | ---: | ---: | ---: |
| 1b66372 | 390 × 844 | 2× mais lenta | 948 | 0,00102 | 965268 |
| 1b66372 | 1440 × 900 | normal | 1120 | 0,00137 | 965268 |
| ca8aebc | 390 × 844 | 2× mais lenta | 480 | 0,00102 | 971583 |
| ca8aebc | 1440 × 900 | normal | 456 | 0,00227 | 971583 |

As medianas ficaram abaixo dos limites de 2500 ms e 0,1. O carregamento inicial cresceu 6315 bytes. Nas 12 medições, o pedido de Glass ocorreu somente após rolar até as competências, dentro da janela seguinte de 1,8 s. A comparação é local e a variação do LCP da base (660 a 2192 ms) recomenda cautela ao interpretar o ganho.

No desktop, os eventos de deslocamento apontaram para navegação, link de projetos e credenciais durante a troca de fontes. Bloquear as fontes em um teste isolado zerou o CLS. Antecipar as quatro fontes latinas em outra simulação também zerou o CLS, mas o LCP passou de 492 para 720 ms nessa amostra. Mantive a configuração de fontes atual, já dentro das metas. Stack e Glass não precisaram de alterações.

## Reprodução

Use Node 24, instale as dependências com npm ci e rode npm run build. Com Chrome instalado, defina PW_CHANNEL como chrome e execute npx playwright test --workers=2 sem outra prévia Astro ativa. Na versão ca8aebc, os 57 testes passaram em 1,1 minuto com a configuração do repositório. O axe não reportou violações nas 68 verificações. A rodada incluiu navegação com referência e rascunho, além de acesso sem JavaScript em um build sem chave local.
