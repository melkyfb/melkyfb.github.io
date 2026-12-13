# Melky.tech

Portfólio estático em Astro, MDX e React. Requer Node 24 e npm.

- Instale com `npm ci` e execute `npm run dev`.
- Gere `dist/` com `npm run build`. O script consulta repositórios públicos do GitHub. Falhas de rede omitem os metadados.
- Edite os pares de arquivos em `src/projects/pt` e `src/projects/en`. Mantenha o mesmo slug nas duas línguas. Os três primeiros por ordem recebem as ilustrações específicas de telemetria, terreno e nuvem.
- Substitua os WebP em public por imagens aprovadas antes de publicar. As imagens iniciais são geradas. O gráfico é ilustrativo.
- O formulário abre o cliente de e-mail até configurar as chaves públicas Web3Forms para recrutadores@melky.tech e recruiters@melky.tech, respectivamente. Use PUBLIC_FORM_PT e PUBLIC_FORM_EN em .env local ou secrets WEB3FORMS_PT e WEB3FORMS_EN no GitHub Actions. Verifique cada destinatário no serviço. As chaves de formulário são incorporadas ao HTML. Nunca use tokens privados nesses campos.
- GitHub Pages com origem GitHub Actions. Push na main inicia publicação. Confirme o domínio melky.tech no Pages e o DNS antes da publicação.
- O mapa carrega do OpenStreetMap somente após clique. Os badges usam imagens externas da Credly.
