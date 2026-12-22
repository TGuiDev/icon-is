# icon_is

Ícones SVG para Ruby e Rails. A gem traz **10.907 ícones** de [Lucide](https://lucide.dev), [Heroicons](https://heroicons.com) e [Tabler](https://tabler.io/icons) e **5.989 logos de marcas** do [theSVG](https://thesvg.org), e os coloca no seu HTML como SVG inline. Não precisa de fonte de ícones nem de JavaScript, e a cor segue o CSS (`currentColor`).

- Tudo fica dentro da gem: nada é buscado na internet enquanto o app roda.
- Só os ícones que você usa são lidos do disco, e cada um fica em cache depois do primeiro uso.
- Sem dependências de runtime. Funciona com Rails, Sinatra, Hanami, Phlex, ViewComponent ou Ruby puro.

Para buscar ícones e copiar o código, use o site: https://tguidev.github.io/icon-is/

## Instalação

```ruby
# Gemfile
gem "icon_is"
```

```bash
bundle install
```

Precisa de Ruby 3.1 ou mais novo.

## Uso

### Rails

O helper `icon` já fica disponível em todas as views:

```erb
<%= icon "heart" %>
<%= icon "heart", set: :lucide, size: 20, class: "text-red-500" %>
<%= icon "home", set: :heroicons, variant: :solid %>
<%= icon "bell", set: :tabler, variant: :filled, title: "Notificações" %>
<%= icon "x", data: { action: "dialog#close" }, stroke_width: 1.5 %>
<%= icon "github", set: :thesvg %>                 <%# logo nas cores da marca %>
<%= icon "github", set: :thesvg, variant: :mono %>  <%# uma cor só, segue o CSS %>
```

### Ruby puro

```ruby
require "icon_is"

IconIs.svg("heart", set: :lucide, size: 24)  # => "<svg ...>...</svg>"
IconIs.exists?("heart", set: :lucide)        # => true
IconIs.sets                                   # => [:lucide, :heroicons, :tabler, :thesvg]
IconIs.icons(set: :tabler, variant: :filled)  # => ["accessible", ...]
```

### JavaScript, TypeScript, React e CDN

Os mesmos ícones estão no pacote npm `icon-is`, gerado dos SVGs da gem e com a mesma versão. Veja [`js/README.md`](js/README.md).

```ts
import { svg } from "icon-is"
import { heart } from "icon-is/lucide"
import { Heart } from "icon-is/react/lucide"

svg(heart, { size: 20 }) // "<svg …>"
```

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/icon-is@0.1.0"></script>
<icon-is name="heart" size="20"></icon-is>
```

### Opções

| Opção | O que faz |
|---|---|
| `set:` | `:lucide`, `:heroicons`, `:tabler` ou `:thesvg`. Padrão: o da configuração (`:lucide`). |
| `variant:` | Variante do conjunto (veja abaixo). Padrão: `:outline` (`:color` no `:thesvg`). |
| `size:` | Largura e altura. Número vira pixels (`20`); texto passa direto (`"1.5em"`). Padrão: 24. |
| `class:` | Classes CSS, somadas à classe padrão da configuração. |
| `title:` | Texto para leitores de tela. Com ele o SVG ganha `role="img"` e `<title>`. Sem ele o ícone é decorativo (`aria-hidden="true"`). |
| `data:`, `aria:` | Hashes que viram `data-*` e `aria-*`. |
| outros | Qualquer outro atributo vai para o `<svg>`. Underscore vira hífen (`stroke_width:` → `stroke-width`). Os valores são sempre escapados. |

Nomes aceitam underscore e símbolos: `icon :arrow_right` é o mesmo que `icon "arrow-right"`.

## Configuração

```ruby
# config/initializers/icon_is.rb
IconIs.configure do |c|
  c.default_set   = :lucide   # conjunto usado quando não passar set:
  c.default_size  = 24        # tamanho quando não passar size:
  c.default_class = "icon"    # classe somada a todo ícone (padrão: nenhuma)
  c.on_missing    = :raise    # :raise ou :warn
end
```

### Ícone inexistente

Se o nome não existir, a gem levanta `IconIs::IconNotFound` com uma sugestão:

```
Icon "hart" not found in lucide/outline. Did you mean "heart"?
```

No Rails em produção o padrão é `:warn`: a página não quebra. No lugar do ícone sai um comentário HTML, e o aviso vai para o log. Em desenvolvimento e teste o padrão é `:raise`. Se você configurar `on_missing`, vale o que você configurou.

## Conjuntos

| Conjunto | `set:` | Variantes | Ícones | Licença |
|---|---|---|---|---|
| [Lucide](https://lucide.dev) 1.94.0 | `:lucide` | `:outline` | 2.524 | ISC |
| [Heroicons](https://heroicons.com) 2.2.0 | `:heroicons` | `:outline`, `:solid` (24px), `:mini` (20px), `:micro` (16px) | 1.288 | MIT |
| [Tabler Icons](https://tabler.io/icons) 3.61.0 | `:tabler` | `:outline`, `:filled` | 7.095 | MIT |
| [theSVG](https://thesvg.org) 4.1.7 (marcas) | `:thesvg` | `:color`, `:mono`, `:light` (fundo claro), `:dark` (fundo escuro) | 5.989 logos | a de cada logo |

As licenças originais vão junto na gem, em `icons/<conjunto>/LICENSE`. No theSVG cada logo tem a sua licença, listada em `icons/thesvg/meta.json`. Só entram logos com licença aberta (CC0, MIT, Apache, BSD, CC-BY, CC-BY-SA e domínio público); os marcados como “Trademark”, “Proprietary”, “Unknown”, não comerciais ou sem derivados ficam de fora. Nem toda marca tem todas as variantes: `:mono` existe para cerca de 60% delas, e `:light`/`:dark` para poucas.

Os logos são marcas registradas dos seus donos. Use-os para indicar o produto ou serviço, sem alterar o desenho e sem dar a entender que a marca apoia o seu projeto.

## Desenvolvimento

```bash
bundle install
bundle exec rake            # testes
bundle exec rake site:dev   # site em modo de desenvolvimento (precisa de Node 20+)
```

### Atualizar os ícones

As versões ficam fixadas em `icons.yml`. Para atualizar um conjunto, mude a versão e rode:

```bash
bundle exec rake icons:sync
```

O comando baixa o pacote do npm, padroniza os SVGs (estilos viram atributos, ids ganham o nome do ícone como prefixo), recusa SVGs inseguros, regrava `icons/<conjunto>/` e mostra quantos ícones entraram e saíram.

### Pacote npm

O pacote fica em `js/`, e `dist/` é gerado de `icons/`. A versão em `js/package.json` tem de ser a mesma de `lib/icon_is/version.rb` (um teste confere).

```bash
bundle exec rake js:test    # compila e testa, comparando cada ícone com a gem
cd js && npm publish        # compila e publica
```

O jsDelivr e o unpkg passam a servir a versão assim que ela está no npm.

### Site

O site fica em `site/`: é um app React com [shadcn/ui](https://ui.shadcn.com) e Tailwind, compilado pelo Vite, com a página inicial, as galerias de ícones e de marcas e a documentação. A documentação tem uma página por assunto (`site/src/docs/`), e os exemplos dela ficam em `site/examples.yml`: são renderizados pela própria gem no build, então um exemplo quebrado faz o build falhar. `bundle exec rake site:build` exporta os ícones e o `icons.json` para `site/public/` e compila o site em `_site/` (precisa de Node 20+). Cada push na branch `main` publica o site no GitHub Pages pelo workflow `.github/workflows/pages.yml`. Para isso funcionar, ative o GitHub Pages no repositório com a origem "GitHub Actions" (Settings → Pages).

## Licença

A gem é MIT (veja `LICENSE.txt`). Os ícones mantêm as licenças dos seus autores: Lucide (ISC), Heroicons (MIT) e Tabler Icons (MIT). Os logos do theSVG mantêm a licença de cada um (`icons/thesvg/meta.json`).
