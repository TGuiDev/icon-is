# icon-is

Ícones de [Lucide](https://lucide.dev), [Heroicons](https://heroicons.com) e [Tabler](https://tabler.io/icons) e logos de marcas do [theSVG](https://thesvg.org) como SVG, para JavaScript, TypeScript, React e HTML puro. É o par da gem Ruby [icon_is](https://github.com/TGuiDev/icon-is).

Busque ícones e copie o código em https://tguidev.github.io/icon-is/

## JavaScript e TypeScript

```bash
npm install icon-is
```

```ts
import { svg } from "icon-is"
import { heart } from "icon-is/lucide"
import { home } from "icon-is/heroicons/solid"

svg(heart, { size: 20, class: "text-red-500", title: "Curtir" }) // "<svg …>"
```

Só os ícones importados entram no bundle. `arrow-right` vira `arrowRight`, `2fa` vira `_2fa` e `delete` vira `delete_`.

Para um ícone só, sem carregar o módulo do conjunto: `import github from "icon-is/thesvg/color/github"`.

## React

```tsx
import { Heart } from "icon-is/react/lucide"

<Heart size={20} className="text-red-500" />
```

## CDN

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/icon-is@0.1.0"></script>

<icon-is name="heart" size="20"></icon-is>
<icon-is name="github" set="thesvg" variant="mono" title="GitHub"></icon-is>
```

## Conjuntos

| Conjunto | Variantes (a primeira é a padrão) |
|---|---|
| `lucide` | `outline` |
| `heroicons` | `outline`, `solid`, `mini`, `micro` |
| `tabler` | `outline`, `filled` |
| `thesvg` | `color`, `mono`, `light`, `dark` |

## Licença

O código é MIT. Os ícones mantêm as licenças dos autores, em `dist/icons/<conjunto>/LICENSE`; a de cada logo está em `dist/icons/thesvg/meta.json`. Os logos são marcas registradas dos seus donos.
