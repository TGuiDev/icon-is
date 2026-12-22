# Pacote JS/TS, React e CDN — design

Data: 2026-12-22

## Intenção

Levar os mesmos ícones e opções da gem a quem não usa Ruby: projetos JS/TS, React e
páginas HTML sem build. Aprovado na conversa, com React incluído a pedido.

## Objetivos

- Pacote npm `icon-is`, em `js/`, gerado de `icons/`, com a mesma versão da gem.
- `svg(icon, opções)` devolve a mesma string que `IconIs.svg`, byte a byte.
- `import { heart } from "icon-is/lucide"`: só os ícones importados entram no bundle.
- `import { Heart } from "icon-is/react/lucide"`: componentes React 18+.
- `<icon-is name="heart">` com um `<script type="module">` da CDN; baixa só os ícones usados.
- Tipos incluídos: nome errado não compila.
- Site: abas JS, React e CDN em cada ícone e páginas na documentação.

## Não-objetivos

- Publicar no npm (depende da conta do dono). Vue, Svelte etc.: `svg()` e a tag atendem.
- Configuração global em JS.

## Anti-objetivos

- A gem passar a depender de rede ou de Node.
- Atributo da página conseguir injetar HTML ou importar um arquivo arbitrário.
- Distribuir ícones sem as licenças.

## Abordagens

- **Um pacote gerado dos SVGs — escolhido.** Uma fonte, uma versão. É grande no disco, pequeno no bundle.
- Um pacote por conjunto: instalação menor, muito mais publicação. Adiado.
- Só CDN, buscando SVGs do GitHub Pages: sem tipos, sem versão fixa. Descartado.

## Decisões

- **Um módulo por variante** com todos os ícones (rápido em Node e nos bundlers) e **um
  módulo por ícone** (`icon-is/thesvg/color/github`), usado pela tag e útil quando o módulo inteiro pesa no modo dev.
- **Nomes:** `arrow-right` → `arrowRight` / `ArrowRight`; dígito no início ganha `_` (`_2fa`);
  palavra reservada ganha `_` no fim (`delete_`); hífen entre dígitos vira `_`.
- **Tag sem shadow DOM:** o CSS da página alcança o SVG. Nome, conjunto e variante são validados antes do `import()`.
- **Base da CDN:** o jsDelivr serve o arquivo padrão em `/npm/icon-is@x.y.z`, sem redirecionar,
  então a tag calcula a raiz do pacote a partir da própria URL.
- Ícone inexistente: aviso no console, tag vazia.
