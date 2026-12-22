// Writes dist/icons and dist/react from the SVGs bundled with the gem.
import fs from "node:fs"
import path from "node:path"

import { componentName, exportName } from "../dist/names.js"
import { SETS } from "../dist/sets.js"

const root = path.resolve(import.meta.dirname, "..")
const source = path.resolve(root, "../icons")
const dist = path.join(root, "dist")

function parse(file) {
  const match = /^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(fs.readFileSync(file, "utf8"))
  if (!match) throw new Error(`Malformed SVG: ${file}`)
  if (match[1].includes("&")) throw new Error(`Escaped root attribute not supported: ${file}`)
  const attrs = Object.fromEntries(Array.from(match[1].matchAll(/([^\s=]+)\s*=\s*"([^"]*)"/g), ([, name, value]) => [name, value]))
  return JSON.stringify({ attrs, body: match[2].trim() })
}

function write(file, lines) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, lines.join("\n") + "\n")
}

function unique(names, toName, where) {
  const ids = names.map(toName)
  if (new Set(ids).size !== ids.length) throw new Error(`Two icons with the same export name in ${where}`)
  return ids
}

for (const [set, { variants }] of Object.entries(SETS)) {
  const manifest = JSON.parse(fs.readFileSync(path.join(source, set, "manifest.json"), "utf8"))
  for (const variant of variants) {
    const where = `${set}/${variant}`
    const names = manifest.variants[variant]
    const ids = unique(names, exportName, where)
    const components = unique(names, componentName, where)
    const icons = names.map((name) => parse(path.join(source, where, `${name}.svg`)))

    write(path.join(dist, "icons", `${where}.js`), ids.map((id, i) => `export const ${id} = ${icons[i]}`))
    write(path.join(dist, "icons", `${where}.d.ts`), [
      `import type { IconData } from "../../render.js"`,
      ...ids.map((id) => `export declare const ${id}: IconData`),
    ])
    names.forEach((name, i) => write(path.join(dist, "icons", where, `${name}.js`), [`export default ${icons[i]}`]))

    // Local aliases, because names such as Object or Symbol would shadow globals.
    write(path.join(dist, "react", `${where}.js`), [
      `import { createIcon } from "../../react.js"`,
      `import { ${ids.map((id, i) => `${id} as i${i}`).join(", ")} } from "../../icons/${where}.js"`,
      ...components.map((id, i) => `export const ${id} = /*#__PURE__*/ createIcon(i${i}, "${id}")`),
    ])
    write(path.join(dist, "react", `${where}.d.ts`), [
      `import type { IconComponent } from "../../react.js"`,
      ...components.map((id) => `export declare const ${id}: IconComponent`),
    ])
  }
  for (const file of ["LICENSE", "meta.json"]) {
    const from = path.join(source, set, file)
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(dist, "icons", set, file))
  }
}
write(path.join(dist, "icon.d.ts"), [`import type { IconData } from "./render.js"`, "declare const icon: IconData", "export default icon"])
