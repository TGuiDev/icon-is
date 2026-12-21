# icon_is — design

Data: 2026-12-21

## Intenção

Uma gem Ruby que entrega ícones SVG prontos para usar em projetos Ruby/Rails
(`<%= icon "heart" %>`), e um site da gem para buscar ícones, copiar o código
e ler a documentação. A meta é publicar no RubyGems para outras pessoas usarem.

No início a gem empacota conjuntos open source. No futuro receberá um conjunto
de ícones próprio, então a estrutura precisa aceitar conjuntos novos sem
mudança de API.

## Objetivos

- Instalar com `gem "icon_is"` e usar sem configuração.
- Helper `icon` nas views Rails; `IconIs.svg` fora do Rails.
- SVG inline no HTML: estilizável por CSS (`currentColor`), sem fonte de ícones,
  sem JavaScript, sem rede em tempo de execução.
- Conjuntos iniciais: **Lucide**, **Heroicons**, **Tabler**.
- Atualizar os conjuntos com um comando de manutenção.
- Site estático com busca, filtro por conjunto/variante e cópia de código,
  publicado no GitHub Pages.

## Não-objetivos (por agora)

- Ícones próprios (vêm depois; a arquitetura de conjuntos já os comporta).
- Ícones do app do usuário (`app/assets/icons`).
- Fonte de ícones, sprites, componentes JS, integrações dedicadas a
  Phlex/ViewComponent (o helper/`IconIs.svg` já servem a eles).
- Separar em várias gems (abordagem B) — só se o tamanho virar problema.

## Anti-objetivos (seria falha mesmo funcionando)

- Depender de rede ou CDN em tempo de execução.
- Carregar todos os ~11 mil SVGs na memória ao iniciar.
- Permitir que atributos passados pelo usuário quebrem ou injetem HTML.
- Distribuir ícones sem as licenças originais.

## Abordagens consideradas

- **A) Uma gem com os SVGs dentro — escolhida.** Um único install, funciona
  offline, ~6 MB no disco / ~1,2 MB compactado (medido: Lucide 1,2 MB,
  Heroicons 0,7 MB, Tabler 4,1 MB). Organizada por conjunto para poder
  virar a B depois.
- B) Gem central + uma gem por conjunto. Instalação enxuta, mas várias gems
  para versionar e publicar. Adiada.
- C) Buscar SVGs de CDN em tempo de execução. Descartada: rede, terceiros,
  latência.
- Site: estático gerado a partir dos SVGs da gem (escolhido) vs app Rails
  (hospedagem e manutenção sem ganho).

## A gem

### API

```erb
<%= icon "heart" %>                                   <%# conjunto padrão %>
<%= icon "heart", set: :lucide, size: 20, class: "text-red-500" %>
<%= icon "home", set: :heroicons, variant: :solid %>
<%= icon "bell", set: :tabler, variant: :filled, title: "Notificações" %>
<%= icon "x", data: { action: "close" }, stroke_width: 1.5 %>
```

```ruby
IconIs.svg("heart", set: :lucide, size: 24)  # => String (SVG)
IconIs.exists?("heart", set: :lucide)        # => true
IconIs.sets                                   # => [:lucide, :heroicons, :tabler]
IconIs.icons(set: :tabler, variant: :filled)  # => ["bell", ...]
```

Regras:

- `size:` define `width` e `height` (número = px; string passa direto, ex. `"1.5em"`).
  Padrão: 24 (configurável).
- `class:` é somada às classes padrão da configuração.
- Atributos extras viram atributos do `<svg>`; `data:`/`aria:` hash viram
  `data-*`/`aria-*`; underscores viram hífens (`stroke_width` → `stroke-width`).
  Todos os valores são escapados.
- Acessibilidade: sem `title:`/`aria_label:` → `aria-hidden="true"`.
  Com `title:` → `role="img"` e `<title>` dentro do SVG.
- No Rails, o retorno é `html_safe` (o conteúdo vem de arquivos da própria gem;
  atributos do usuário são escapados).

### Conjuntos e variantes

| Conjunto | Variantes | Padrão | Origem npm | Licença |
|---|---|---|---|---|
| `:lucide` | `:outline` | `:outline` | `lucide-static` | ISC |
| `:heroicons` | `:outline` (24), `:solid` (24), `:mini` (20), `:micro` (16) | `:outline` | `heroicons` | MIT |
| `:tabler` | `:outline`, `:filled` | `:outline` | `@tabler/icons` | MIT |

Cada conjunto é registrado por uma API interna
(`IconIs.register_set(name, path:, variants:, default_variant:)`) — é por ela
que o conjunto próprio entrará no futuro.

### Configuração

```ruby
IconIs.configure do |c|
  c.default_set   = :lucide
  c.default_size  = 24
  c.default_class = "icon"      # nil por padrão
  c.on_missing    = :raise       # :raise | :warn (comentário HTML + log)
end
```

Padrão de `on_missing`: `:raise` em dev/test, `:warn` em produção (no Rails).

### Erros

`IconIs::IconNotFound` com sugestões de nomes parecidos (via `DidYouMean`):
`Icon "hart" not found in lucide/outline. Did you mean "heart"?`
Conjunto ou variante desconhecidos também levantam erro claro.

### Desempenho

Leitura sob demanda do arquivo do ícone, cache em memória (hash thread-safe)
do SVG já parseado/normalizado. Lista de nomes por conjunto/variante lida de um
manifesto JSON só quando necessário (sugestões, `icons`, `exists?`).

### Estrutura

```
lib/icon_is.rb
lib/icon_is/{version,configuration,icon_set,registry,renderer,errors}.rb
lib/icon_is/railtie.rb          # helper `icon` no ActionView
lib/icon_is/helper.rb
icons/<set>/<variant>/<name>.svg
icons/<set>/manifest.json       # versão de origem, nomes, tags
icons/<set>/LICENSE
```

O Rails é dependência opcional (Railtie só carrega se `Rails` existir).
Ruby >= 3.1.

## Sincronização dos ícones

`rake icons:sync` (só para mantenedores, não roda na máquina do usuário):

1. Lê versões fixadas em `icons.yml` (ex.: `lucide-static: 1.94.0`).
2. Baixa o tarball de `registry.npmjs.org`, extrai só os SVGs relevantes.
3. Normaliza cada SVG: remove `width`, `height`, `class` e comentários;
   mantém `viewBox` e atributos de traço/preenchimento.
4. Grava em `icons/<set>/<variant>/`, gera `manifest.json` (incluindo tags
   quando o pacote fornece — Lucide e Tabler fornecem) e copia a LICENSE.
5. Mostra um resumo (adicionados/removidos por conjunto).

Atualizar um conjunto = mudar a versão em `icons.yml` e rodar o comando.

## O site

- Estático, gerado por `rake site:build` em `_site/`, a partir de `icons/`.
- Página principal: busca instantânea por nome e tags, filtro por conjunto e
  variante, grade de ícones com carregamento preguiçoso (`<img loading="lazy">`
  ou renderização por rolagem — ~11 mil itens não podem ir todos de uma vez).
- Ao clicar num ícone: painel com prévia, ajuste de tamanho, botões para
  copiar o helper (`<%= icon "heart", set: :lucide %>`), copiar o SVG e baixar.
- Página de documentação: instalação, uso, configuração, conjuntos e licenças.
- HTML/CSS/JS puros, sem framework.
- Deploy pelo GitHub Actions para o GitHub Pages a cada push na branch principal.

## Qualidade

- Testes com Minitest: renderização, atributos e escape, acessibilidade,
  variantes, erros e sugestões, helper Rails (com ActionView), sync (com
  tarball de fixture, sem rede).
- GitHub Actions: testes em Ruby 3.1–3.3 + build do site.
- README (em português) com instalação, uso e créditos/licenças dos conjuntos.

## Deixado para quem constrói

- Formato exato do `manifest.json` e do índice de busca do site.
- Visual do site (seguir boas práticas de design; sem referência imposta).
- Detalhes do script de deploy.

## Decisões tomadas

- Site, documentação e README em **português** (decisão do usuário).
  Mensagens de erro e nomes no código da gem ficam em inglês (convenção Ruby).
- Nome da gem `icon_is` (aprovado; disponibilidade no RubyGems a conferir).

## Decisões minhas

- Lucide como conjunto padrão.
- `on_missing` padrão `:raise` em dev/test e `:warn` em produção.
- Publicar no RubyGems fica com você; o projeto deixa tudo pronto
  (`gem build`).
