# Changelog

## 0.1.0

Primeira versão.

- Helper `icon` para Rails e `IconIs.svg` para Ruby puro.
- Ícones: Lucide 1.94.0, Heroicons 2.2.0 e Tabler Icons 3.61.0.
- Logos de marcas: conjunto `:thesvg`, com 5.989 logos do theSVG 4.1.7 nas variantes `:color` (padrão), `:mono`, `:light` e `:dark`. Só entram logos com licença aberta; a licença de cada um fica em `icons/thesvg/meta.json`.
- Cada `id` dentro dos SVGs leva o nome do ícone, então dois logos na mesma página não dividem gradientes.
- Configuração de conjunto, tamanho e classe padrão, e de `on_missing`.
- Pacote npm `icon-is` (em `js/`): os mesmos ícones para JavaScript, TypeScript e React, e a tag `<icon-is>` para usar via CDN.
- Site com busca, galerias de ícones e de marcas, e documentação em português.
