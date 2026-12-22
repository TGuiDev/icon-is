// Code to copy for each icon outside Ruby. The names come from the npm package itself.
import { componentName, exportName } from "../../../js/src/names"
import type { Icon, IconSet } from "@/lib/data"

const isDefault = (icon: Icon, sets: Map<string, IconSet>) => icon.variant === sets.get(icon.set)?.default_variant
const modulePath = (icon: Icon, sets: Map<string, IconSet>) => (isDefault(icon, sets) ? icon.set : `${icon.set}/${icon.variant}`)

export const cdnUrl = (version: string) => `https://cdn.jsdelivr.net/npm/icon-is@${version}`

export function jsFor(icon: Icon, sets: Map<string, IconSet>) {
  const name = exportName(icon.name)
  return `import { svg } from "icon-is"\nimport { ${name} } from "icon-is/${modulePath(icon, sets)}"\n\nsvg(${name})`
}

export function reactFor(icon: Icon, sets: Map<string, IconSet>) {
  const name = componentName(icon.name)
  return `import { ${name} } from "icon-is/react/${modulePath(icon, sets)}"\n\n<${name} />`
}

export function cdnFor(icon: Icon, sets: Map<string, IconSet>, version: string) {
  const attrs = [`name="${icon.name}"`]
  if (icon.set !== "lucide") attrs.push(`set="${icon.set}"`)
  if (!isDefault(icon, sets)) attrs.push(`variant="${icon.variant}"`)
  return `<script type="module" src="${cdnUrl(version)}"></script>\n\n<icon-is ${attrs.join(" ")}></icon-is>`
}
