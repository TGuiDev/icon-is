import { assetUrl } from "@/lib/paths"

export type Kind = "icons" | "brands"

/** Brand sets carry, per icon: display name, brand color, license, website. */
export type BrandMeta = [title: string, hex: string, license: string, url: string]

export type IconSet = {
  id: string
  label: string
  kind: Kind
  version: string
  license: string
  homepage?: string
  variants: string[]
  default_variant: string
  meta?: Record<string, BrandMeta>
}

export type Icon = { name: string; set: string; variant: string; tags: string[] }

export type IconData = { version: string; sets: Map<string, IconSet>; icons: Icon[]; keys: Set<string> }

type RawData = { version: string; sets: IconSet[]; icons: [string, string, string, string[]][] }

let cache: Promise<IconData> | null = null

export function loadIconData(): Promise<IconData> {
  cache ??= fetch(assetUrl("data/icons.json"))
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json() as Promise<RawData>
    })
    .then((raw) => ({
      version: raw.version,
      sets: new Map(raw.sets.map((s) => [s.id, s])),
      icons: raw.icons.map(([name, set, variant, tags]) => ({
        name,
        set,
        variant,
        tags: tags.map((t) => t.toLowerCase()),
      })),
      keys: new Set(raw.icons.map(([name, set, variant]) => `${set}/${variant}/${name}`)),
    }))
  return cache
}

export const kindOf = (icon: Pick<Icon, "set">, data: IconData): Kind => data.sets.get(icon.set)?.kind ?? "icons"

export const brandMeta = (icon: Pick<Icon, "set" | "name">, data: IconData) => data.sets.get(icon.set)?.meta?.[icon.name]

/** Display name: the brand's name for logos, the file name for icons. */
export const displayName = (icon: Icon, data: IconData) => brandMeta(icon, data)?.[0] ?? icon.name

export const galleryPath = (kind: Kind) => (kind === "brands" ? "marcas.html" : "icones.html")

/** Link that opens the icon's sheet in its gallery. */
export const iconLink = (icon: Pick<Icon, "name" | "set" | "variant">, data: IconData) =>
  `${galleryPath(kindOf(icon, data))}?icon=${icon.set}/${icon.variant}/${icon.name}`

export const hasIcon = (data: IconData, set: string, variant: string, name: string) => data.keys.has(`${set}/${variant}/${name}`)

/** For a color logo, the brand's own versions for light and dark backgrounds, when it has them. */
export function themedPaths(icon: Icon, data: IconData) {
  if (data.sets.get(icon.set)?.kind !== "brands" || icon.variant !== "color") return null
  const light = hasIcon(data, icon.set, "light", icon.name) ? { ...icon, variant: "light" } : icon
  const dark = hasIcon(data, icon.set, "dark", icon.name) ? { ...icon, variant: "dark" } : icon
  return light === icon && dark === icon ? null : { light: iconPath(light), dark: iconPath(dark) }
}

export const iconPath = (i: Pick<Icon, "name" | "set" | "variant">) => `icons/${i.set}/${i.variant}/${i.name}.svg`

export function helperFor(icon: Icon, sets: Map<string, IconSet>) {
  const parts = [`icon "${icon.name}"`, `set: :${icon.set}`]
  if (icon.variant !== sets.get(icon.set)?.default_variant) parts.push(`variant: :${icon.variant}`)
  return `<%= ${parts.join(", ")} %>`
}

function score(icon: Icon, q: string, qName: string) {
  if (!q) return 1
  if (icon.name === qName) return 100
  if (icon.name.startsWith(qName)) return 80
  if (icon.name.includes(qName)) return 60
  if (icon.tags.includes(q)) return 40
  if (icon.tags.some((t) => t.includes(q))) return 20
  return 0
}

/** set === "" means every set (of the kind, when given), each in its default variant. */
export function searchIcons(data: IconData, query: string, set: string, variant: string, limit = Infinity, kind?: Kind) {
  const q = query.trim().toLowerCase()
  const qName = q.replace(/[\s_]+/g, "-")
  const scored: [number, Icon][] = []
  for (const icon of data.icons) {
    if (set) {
      if (icon.set !== set || icon.variant !== variant) continue
    } else {
      const info = data.sets.get(icon.set)
      if (icon.variant !== info?.default_variant || (kind && info.kind !== kind)) continue
    }
    const s = score(icon, q, qName)
    if (s > 0) scored.push([s, icon])
  }
  if (q) scored.sort((a, b) => b[0] - a[0])
  return scored.slice(0, limit).map(([, icon]) => icon)
}

export type Example = { lang: "erb" | "ruby"; code: string; html?: string }

let examples: Promise<Record<string, Example>> | null = null

export function loadExamples() {
  examples ??= fetch(assetUrl("data/examples.json")).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return r.json() as Promise<Record<string, Example>>
  })
  return examples
}

export const formatNumber = (n: number) => new Intl.NumberFormat("pt-BR").format(n)
