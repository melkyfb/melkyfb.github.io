# Melky.tech

Site no ar: [melky.tech/pt](https://melky.tech/pt/) · [melky.tech/en](https://melky.tech/en/)

Portfólio estático em Astro, MDX e React. Requer Node 24 e npm.

- Instale com `npm ci` e execute `npm run dev`.
- Gere `dist/` com `npm run build`. O script consulta repositórios públicos do GitHub. Falhas de rede omitem os metadados.
- Edite os pares de arquivos em `src/projects/pt` e `src/projects/en`. Mantenha o mesmo slug nas duas línguas. Os três primeiros por ordem recebem as ilustrações específicas de telemetria, edição colaborativa e nuvem. Use `featured: false` para preservar uma página sem exibi-la nos destaques.
- Substitua os WebP em public por imagens aprovadas antes de publicar. As imagens iniciais são geradas. O gráfico é ilustrativo.
- O build usa o secret VITE_WEB3FORMS_KEY nos dois idiomas. Para um destinatário separado em inglês configure WEB3FORMS_EN. O destinatário depende da chave cadastrada no Web3Forms. Os links de e-mail permanecem específicos de cada idioma. Para teste local use PUBLIC_FORM_PT e PUBLIC_FORM_EN no .env. Sem chave, o contato abre o cliente de e-mail. As chaves públicas do formulário entram no HTML.
- GitHub Pages com origem GitHub Actions. Push na main inicia publicação. Confirme o domínio melky.tech no Pages e o DNS antes da publicação.
- O mapa carrega do OpenStreetMap somente após clique. Os badges usam imagens externas da Credly.
