# Site com shadcn/ui — design

Data: 2026-12-21

## Intenção

O visual do primeiro site não agradou. Refazer o site com os componentes reais do
shadcn/ui, mantendo o que ele já faz (buscar, filtrar, copiar helper/SVG, docs).

## Abordagens

- **React + Tailwind + shadcn/ui de verdade — escolhida.** Componentes reais
  (Command, Sheet/Dialog, Tabs, Badge, Button, Slider, Tooltip, Sonner). Custo:
  Node/npm no projeto e build no GitHub Actions. A gem não muda.
- Só imitar o visual em CSS sobre o site atual. Descartada: imitação, sem o
  comportamento dos componentes.

## Design

- Paleta neutra (zinc) do shadcn, bordas finas, cantos arredondados, fonte Geist,
  tema claro/escuro com botão de alternar (segue o sistema por padrão).
- Topo: marca, busca estilo `⌘K` (Command), Documentação, GitHub, tema.
- Abertura: título simples, comando de instalação com botão de copiar, total de ícones.
- Filtros: abas por conjunto (Todos, Lucide, Heroicons, Tabler) e grupo de botões
  para variantes; campo de busca acima da grade.
- Grade: cartões discretos; nome no tooltip e abaixo do ícone; carregamento por lotes.
- Clique: painel lateral (Sheet) com prévia, slider de tamanho, abas ERB/SVG com
  copiar, baixar SVG, tags, licença.
- Docs: estilo da documentação do shadcn, menu lateral, blocos de código com copiar,
  tabela de conjuntos gerada dos dados.
- Sai a linha de código gigante como campo de busca.

## Como é construído

- `site/` vira um app Vite + React + TypeScript + Tailwind v4, com duas páginas
  (`index.html`, `docs.html`) e `base` relativa para funcionar no GitHub Pages.
- Componentes shadcn escritos em `site/src/components/ui/` (o CLI do shadcn
  precisa de rede que esta máquina não tem; o código é o mesmo).
- `site/build.rb` continua gerando os dados: `icons.json`, cópia dos SVGs e das
  LICENSE para `site/public/`. `rake site:build` roda isso e depois `npm run build`
  → `_site/`.
- Mesmo comportamento de URL (`?q=&set=&variant=`), atalho `/` e `⌘K`.

## Não-objetivos

- Mudar a gem, os ícones ou o conteúdo da documentação.
