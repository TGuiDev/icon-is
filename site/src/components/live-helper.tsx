import { useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { useBackdrop } from "@/lib/contrast"
import { hasIcon, iconPath, type IconData } from "@/lib/data"
import { assetUrl } from "@/lib/paths"

type Demo = { name: string; set: string; variant?: string }

const DEMOS: Demo[] = [
  { name: "rocket", set: "lucide" },
  { name: "ruby", set: "thesvg" },
  { name: "sparkles", set: "heroicons", variant: "solid" },
  { name: "postgresql", set: "thesvg" },
  { name: "bell-ringing", set: "tabler" },
  { name: "figma", set: "thesvg" },
  { name: "coffee", set: "lucide" },
  { name: "github", set: "thesvg", variant: "mono" },
  { name: "heart", set: "tabler", variant: "filled" },
  { name: "docker", set: "thesvg" },
]

const SETS = ["lucide", "heroicons", "tabler", "thesvg"]

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

/** Closest name, like the gem's did_you_mean suggestion. */
function suggest(names: string[], key: string) {
  let best: string | null = null
  let bestScore = Math.max(2, Math.floor(key.length / 3)) + 1
  for (const name of names) {
    if (Math.abs(name.length - key.length) >= bestScore) continue
    const d = distance(key, name)
    if (d < bestScore) [best, bestScore] = [name, d]
  }
  return best
}

const FALLBACK: Record<string, string> = { lucide: "rocket", heroicons: "rocket-launch", tabler: "rocket", thesvg: "ruby" }

/** Name to show after switching set or variant: the same icon when the new
 *  set has it, else a close relative (rocket → rocket-launch), else a default. */
function resolveName(data: IconData | null, set: string, variant: string, name: string) {
  if (!data) return name
  const key = name.trim().toLowerCase().replace(/[\s_]+/g, "-")
  if (hasIcon(data, set, variant, key)) return key
  const names = data.icons.filter((i) => i.set === set && i.variant === variant).map((i) => i.name)
  const related = key && (names.find((n) => n.startsWith(`${key}-`)) ?? names.find((n) => n.endsWith(`-${key}`)))
  if (related) return related
  const known = new Set(names)
  const familiar = [FALLBACK[set], ...DEMOS.map((d) => d.name), "github", "vercel", "star", "heart", "home"]
  return familiar.find((n) => known.has(n)) ?? names[0] ?? key
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** The hero: an editable `<%= icon … %>` line and the SVG it renders. Types
 *  through a few demos on its own until the visitor touches it. */
export function LiveHelper({ data }: { data: IconData | null }) {
  const [name, setName] = useState(DEMOS[0].name)
  const [set, setSet] = useState(DEMOS[0].set)
  const [variant, setVariant] = useState<string | undefined>(undefined)
  const [auto, setAuto] = useState(true)
  const [svg, setSvg] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // The name the visitor (or the demo) asked for; switching set starts from it,
  // so rocket stays rocket in tabler instead of drifting to rocket-launch.
  const baseName = useRef(DEMOS[0].name)

  // Typewriter loop over DEMOS.
  useEffect(() => {
    if (!auto || !data) return
    if (reducedMotion()) {
      let i = 0
      const t = setInterval(() => {
        i = (i + 1) % DEMOS.length
        setName(DEMOS[i].name)
        baseName.current = DEMOS[i].name
        setSet(DEMOS[i].set)
        setVariant(DEMOS[i].variant)
      }, 3200)
      return () => clearInterval(t)
    }
    let cancelled = false
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      for (let i = 1; !cancelled; i = (i + 1) % DEMOS.length) {
        await sleep(2200)
        for (let n = DEMOS[(i + DEMOS.length - 1) % DEMOS.length].name.length; n >= 0 && !cancelled; n--) {
          setName((v) => v.slice(0, n))
          await sleep(28)
        }
        if (cancelled) return
        const demo = DEMOS[i]
        baseName.current = demo.name
        setSet(demo.set)
        setVariant(demo.variant)
        for (let n = 1; n <= demo.name.length && !cancelled; n++) {
          setName(demo.name.slice(0, n))
          await sleep(55)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [auto, data])

  const info = data?.sets.get(set)
  const activeVariant = variant ?? info?.default_variant ?? ""
  const key = name.trim().toLowerCase().replace(/[\s_]+/g, "-")
  const exists = useMemo(
    () => !!data && hasIcon(data, set, activeVariant, key),
    [data, set, activeVariant, key]
  )
  const suggestion = useMemo(() => {
    if (!data || exists || !key) return null
    return suggest(data.icons.filter((i) => i.set === set && i.variant === activeVariant).map((i) => i.name), key)
  }, [data, exists, key, set, activeVariant])

  useEffect(() => {
    if (!exists) return
    let active = true
    fetch(assetUrl(iconPath({ name: key, set, variant: activeVariant })))
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((text) => active && text.trim().startsWith("<svg") && setSvg(text.trim()))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [exists, key, set, activeVariant])

  const colored = info?.kind === "brands" && activeVariant !== "mono"
  const backdrop = useBackdrop(colored && exists ? assetUrl(iconPath({ name: key, set, variant: activeVariant })) : null, activeVariant)

  const takeOver = () => auto && setAuto(false)
  const showVariant = variant && variant !== info?.default_variant
  const rendered = svg?.replace(/^<svg\b/, '<svg width="112" height="112" aria-hidden="true"')

  return (
    <div className="overflow-hidden rounded-xl border shadow-sm">
      <div className="bg-zinc-950 px-5 py-4 text-zinc-100 sm:px-6 sm:py-5">
        <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-zinc-500">
          <span>app/views/home/index.html.erb</span>
          <span className={cn("transition-opacity", auto ? "opacity-100" : "opacity-0")}>digite um nome ↓</span>
        </div>
        <label className="block font-mono text-lg leading-relaxed break-words sm:text-xl">
          <span className="sr-only">Nome do ícone</span>
          <span className="text-zinc-500">{"<%= "}</span>
          <span className="text-sky-300">icon</span> <span className="text-emerald-300">"</span>
          <input
            ref={inputRef}
            value={name}
            onChange={(e) => {
              takeOver()
              setName(e.target.value.slice(0, 40))
              baseName.current = e.target.value.slice(0, 40)
            }}
            onFocus={takeOver}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            style={{ width: `${Math.max(name.length, 1)}ch` }}
            className="caret-emerald-300 rounded-sm bg-transparent text-emerald-300 outline-none focus-visible:bg-white/10"
          />
          <span className="text-emerald-300">"</span>
          <span className="text-zinc-400">, set: </span>
          <span className="text-amber-300">:{set}</span>
          {showVariant && (
            <>
              <span className="text-zinc-400">, variant: </span>
              <span className="text-amber-300">:{variant}</span>
            </>
          )}
          <span className="text-zinc-500">{" %>"}</span>
        </label>
        <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Conjunto">
          {SETS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                takeOver()
                setSet(s)
                setVariant(undefined)
                setName(resolveName(data, s, data?.sets.get(s)?.default_variant ?? "", baseName.current))
              }}
              aria-pressed={s === set}
              className={cn(
                "rounded-md px-2 py-1 font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none",
                s === set ? "bg-zinc-100 text-zinc-900" : "text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
              )}
            >
              :{s}
            </button>
          ))}
          {info && info.variants.length > 1 && <span className="mx-1 h-4 w-px bg-zinc-700" aria-hidden="true" />}
          {info &&
            info.variants.length > 1 &&
            info.variants.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  takeOver()
                  setVariant(v)
                  setName(resolveName(data, set, v, baseName.current))
                }}
                aria-pressed={v === activeVariant}
                className={cn(
                  "rounded-md px-2 py-1 font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none",
                  v === activeVariant ? "bg-zinc-700 text-zinc-50" : "text-zinc-500 hover:bg-white/10 hover:text-zinc-100"
                )}
              >
                {v}
              </button>
            ))}
        </div>
      </div>

      <div
        {...backdrop}
        className="logo-stage relative grid h-56 place-items-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:18px_18px] sm:h-64"
        aria-live="polite"
      >
        {rendered && (exists || auto) ? (
          <span key={rendered.length + (svg?.slice(-40) ?? "")} className="animate-in fade-in zoom-in-95 duration-300" dangerouslySetInnerHTML={{ __html: rendered }} />
        ) : !data ? (
          <span className="text-muted-foreground text-sm">Carregando…</span>
        ) : key ? (
          <div className="max-w-md px-6 text-center font-mono text-xs leading-relaxed">
            <p className="text-destructive">
              IconIs::IconNotFound: Icon "{key}" not found in {set}/{activeVariant}.
              {suggestion && <> Did you mean "{suggestion}"?</>}
            </p>
            {suggestion && (
              <button type="button" onClick={() => { setName(suggestion); baseName.current = suggestion }} className="text-muted-foreground hover:text-foreground mt-3 underline underline-offset-4">
                usar "{suggestion}"
              </button>
            )}
          </div>
        ) : null}
        <span className="text-muted-foreground absolute right-4 bottom-3 font-mono text-[11px]">
          {exists && svg ? `<svg> · ${(new Blob([svg]).size / 1024).toFixed(1).replace(".", ",")} KB` : ""}
        </span>
      </div>
    </div>
  )
}
