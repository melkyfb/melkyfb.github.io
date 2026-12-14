# Validação do portfólio em 14 de dezembro de 2026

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
| Revisão com ajustes de alvos | 390 × 844 | 2× mais lenta | 500 | 0,00102 | 971171 |
| Revisão com ajustes de alvos | 1440 × 900 | normal | 432 | 0,00227 | 971171 |

As medianas ficaram abaixo dos limites de 2500 ms e 0,1. O carregamento inicial cresceu 5903 bytes. Nas 12 medições, o pedido de Glass ocorreu somente após rolar até as competências, dentro da janela seguinte de 1,8 s. A comparação é local e a variação do LCP da base (660 a 2192 ms) recomenda cautela ao interpretar o ganho.

No desktop, os eventos de deslocamento apontaram para navegação, link de projetos e credenciais durante a troca de fontes. Bloquear as fontes em um teste isolado zerou o CLS. Antecipar as quatro fontes latinas em outra simulação também zerou o CLS, mas o LCP passou de 492 para 720 ms nessa amostra. Mantive a configuração de fontes atual, já dentro das metas. Stack e Glass não precisaram de alterações.

## Reprodução

Use Node 24, instale as dependências com npm ci e rode npm run build. Com Chrome instalado, defina PW_CHANNEL como chrome e execute npx playwright test --workers=2 sem outra prévia Astro ativa. Na rodada com a prévia local já aberta na porta 4578, a suíte usou uma configuração temporária apontando para esse servidor com service workers bloqueados. Os 54 testes passaram em 1,1 minuto, sem violações reportadas pelo axe nas 68 verificações.
