# Documentação em páginas — design

Data: 2026-12-21

## Intenção

A documentação era uma página só. Organizar em páginas separadas, agrupadas, com
exemplos que mostram o resultado visual e o código.

## Design (aprovado)

- Uma página por assunto, com endereço próprio (`docs/<slug>.html`), agrupadas no menu:
  - Primeiros passos: Introdução, Instalação, Uso básico
  - Guias: Tamanho e cor, Variantes, Acessibilidade, Classes e atributos, Configuração, Ícone inexistente
  - Integrações: Rails, Ruby puro e Sinatra, Phlex, ViewComponent
  - Referência: API, Conjuntos (amostras de cada variante)
  - Manutenção: Atualizar os ícones
- Exemplos no formato do shadcn: abas Prévia / Código / HTML gerado.
- Prévia e HTML são gerados pela própria gem no build do site (o ERB do exemplo é
  renderizado com ActionView + o helper `icon`; exemplos Ruby são avaliados e
  anotados com `# =>`). A documentação não pode divergir do comportamento real.
  Um exemplo que falha quebra o build.
- Navegação: menu de grupos à esquerda (painel lateral no celular), "Nesta página"
  à direita, Anterior/Próxima no fim. `⌘K` busca ícones e páginas.
- `docs.html` antigo redireciona para `docs/`.

## Como é construído

- `site/examples.yml`: exemplos (id, tipo erb|ruby, código, preparação opcional).
- `site/build.rb` gera `data/examples.json` junto com `icons.json`.
- `site/src/docs/pages.ts`: lista de páginas (slug, título, grupo). O `vite.config.ts`
  gera um HTML por página em `site/docs/` (ignorado pelo git) e usa como entradas.
- Links e dados usam a raiz do site informada pela página (`data-root`), para
  funcionar tanto em `/` quanto em `/docs/`.
