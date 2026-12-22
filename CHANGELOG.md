# Changelog

## Não lançado

- Pacote npm `icon-is` (em `js/`): os mesmos ícones para JavaScript, TypeScript e React, e a tag `<icon-is>` para usar via CDN.
- Site: código colorido, documentação reorganizada por plataforma e novo topo da página inicial.
- Site: logos pretos ou brancos não somem mais no fundo da página; aparecem sobre um fundo que contrasta.
- Novo conjunto `:thesvg`: 5.989 logos de marcas do theSVG 4.1.7, nas variantes `:color` (padrão), `:mono`, `:light` e `:dark`. Só entram logos com licença aberta; a licença de cada um fica em `icons/thesvg/meta.json`.
- A sincronização transforma estilos inline em atributos, põe o nome do ícone na frente de cada `id` (dois logos na mesma página não dividem gradientes) e aceita `<use>` e filtros que apontam só para dentro do próprio SVG.
- Site: página inicial nova, galerias separadas para ícones e marcas.

## 0.1.0

- Primeira versão: helper `icon` para Rails e `IconIs.svg` para Ruby puro.
- Conjuntos Lucide 1.94.0, Heroicons 2.2.0 e Tabler Icons 3.61.0.
- Configuração de conjunto, tamanho e classe padrão, e de `on_missing`.
- Site com busca e documentação em português.
