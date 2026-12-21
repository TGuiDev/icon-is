import { assetUrl } from "@/lib/paths"

export type IconSet = {
  id: string
  label: string
  version: string
  license: string
  homepage?: string
  variants: string[]
  default_variant: string
}

export type Icon = { name: string; set: string; variant: string; tags: string[] }

export type IconData = { version: string; sets: Map<string, IconSet>; icons: Icon[] }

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
    }))
  return cache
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

/** set === "" means every set, each in its default variant. */
export function searchIcons(data: IconData, query: string, set: string, variant: string, limit = Infinity) {
  const q = query.trim().toLowerCase()
  const qName = q.replace(/[\s_]+/g, "-")
  const scored: [number, Icon][] = []
  for (const icon of data.icons) {
    if (set) {
      if (icon.set !== set || icon.variant !== variant) continue
    } else if (icon.variant !== data.sets.get(icon.set)?.default_variant) {
      continue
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
