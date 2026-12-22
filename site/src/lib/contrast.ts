import { useEffect, useState } from "react"

export type Tone = "light" | "dark"

/** Share of the logo's pixels that stand out on a light and on a dark background. */
type Visibility = Record<Tone, number>

const SIZE = 32
const MIN_RATIO = 1.35 // below this contrast ratio a pixel is as good as invisible
const MIN_VISIBLE = 0.35
const LUMINANCE: Visibility = { light: 1, dark: 0.008 } // the card color of each theme

const linear = (c: number) => (c <= 10 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4)
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

let canvas: CanvasRenderingContext2D | null = null

function sample(img: HTMLImageElement): Visibility | null {
  canvas ??= Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE }).getContext("2d", { willReadFrequently: true })
  if (!canvas) return null
  canvas.clearRect(0, 0, SIZE, SIZE)
  canvas.drawImage(img, 0, 0, SIZE, SIZE)
  const { data } = canvas.getImageData(0, 0, SIZE, SIZE)
  let total = 0
  const seen: Visibility = { light: 0, dark: 0 }
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 100) continue
    total++
    const l = 0.2126 * linear(data[i]) + 0.7152 * linear(data[i + 1]) + 0.0722 * linear(data[i + 2])
    if (ratio(l, LUMINANCE.light) > MIN_RATIO) seen.light++
    if (ratio(l, LUMINANCE.dark) > MIN_RATIO) seen.dark++
  }
  return total ? { light: seen.light / total, dark: seen.dark / total } : null
}

async function decode(src: string) {
  const img = new Image(SIZE, SIZE)
  img.src = src
  await img.decode()
  return img
}

export async function measure(url: string): Promise<Visibility | null> {
  try {
    const direct = sample(await decode(url))
    if (direct) return direct
    // Some browsers draw nothing for an SVG without width and height.
    const svg = (await (await fetch(url)).text()).replace(/^\s*<svg\b/, `<svg width="${SIZE}" height="${SIZE}"`)
    return sample(await decode(`data:image/svg+xml,${encodeURIComponent(svg)}`))
  } catch {
    return null
  }
}

const pending = new Map<string, Promise<Visibility | null>>()
const measured = new Map<string, Visibility | null>()

const other = (tone: Tone): Tone => (tone === "light" ? "dark" : "light")

/** The background to show a logo on, when the page has the given one. */
export function toneFor(page: Tone, variant: string, seen: Visibility | null | undefined): Tone {
  // :light and :dark are made for one background, whatever the page has.
  const wanted = variant === "light" || variant === "dark" ? variant : page
  if (seen && seen[wanted] < MIN_VISIBLE && seen[other(wanted)] > seen[wanted]) return other(wanted)
  return wanted
}

/**
 * Attributes that put a contrasting background behind a logo in the theme
 * where it would vanish (see [data-on-light] and [data-on-dark] in index.css).
 * `url` null means there is nothing to check.
 */
export function useBackdrop(url: string | null, variant: string) {
  const [, update] = useState(0)
  useEffect(() => {
    if (!url || measured.has(url)) return
    let active = true
    if (!pending.has(url)) pending.set(url, measure(url).then((v) => (measured.set(url, v), v)))
    void pending.get(url)!.then(() => active && update((n) => n + 1))
    return () => {
      active = false
    }
  }, [url])

  if (!url) return {}
  const seen = measured.get(url)
  return { "data-on-light": toneFor("light", variant, seen), "data-on-dark": toneFor("dark", variant, seen) }
}
