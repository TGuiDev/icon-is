/** One icon: the attributes of its `<svg>` and the markup inside it. */
export type IconData = { readonly attrs: Readonly<Record<string, string>>; readonly body: string }

export type ClassValue = string | null | undefined | false | ClassValue[] | { [name: string]: unknown }
export type AttrValue = string | number | boolean | null | undefined

export type SvgOptions = {
  /** Width and height. A number is pixels; text such as "1.5em" is used as is. Default: 24. */
  size?: number | string | null
  /** CSS classes: text, array or `{ name: condition }`. */
  class?: ClassValue
  /** Text for screen readers. Without it the icon is decorative (`aria-hidden`). */
  title?: string | null
  data?: Record<string, AttrValue>
  aria?: Record<string, AttrValue>
  /** Any other attribute of the `<svg>`. `_` becomes `-`. */
  [attribute: string]: unknown
}

export const DEFAULT_SIZE = 24
const ATTR_NAME = /^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/
const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char])
const dasherize = (name: string) => name.replace(/_/g, "-")

function classList(value: ClassValue): string[] {
  if (value == null || value === false) return []
  if (Array.isArray(value)) return value.flatMap(classList)
  if (typeof value === "object") return Object.keys(value).filter((name) => value[name]).flatMap(classList)
  return String(value).split(/\s+/).filter(Boolean)
}

/** Renders the icon as an `<svg>` string, exactly like `IconIs.svg` in the Ruby gem. */
export function svg(icon: IconData, options: SvgOptions = {}): string {
  const { size, class: classes, title, ...rest } = options
  const out = new Map(Object.entries(icon.attrs))
  const dimension = String(size ?? DEFAULT_SIZE)
  out.set("width", dimension)
  out.set("height", dimension)

  const names = classList(classes)
  if (names.length) out.set("class", names.join(" "))

  const set = (name: string, value: unknown) => {
    if (!ATTR_NAME.test(name)) throw new TypeError(`Invalid attribute name: ${JSON.stringify(name)}`)
    if (value == null || value === false) out.delete(name)
    else out.set(name, value === true ? name : String(value))
  }
  for (const [name, value] of Object.entries(rest)) {
    if ((name === "data" || name === "aria") && value !== null && typeof value === "object") {
      for (const [key, nested] of Object.entries(value)) set(`${name}-${dasherize(key)}`, nested)
    } else {
      set(dasherize(name), value)
    }
  }

  let body = icon.body
  if (title != null) {
    out.set("role", "img")
    out.delete("aria-hidden")
    body = `<title>${escapeHtml(String(title))}</title>${body}`
  } else if (!out.has("aria-label") && !out.has("aria-labelledby")) {
    out.set("aria-hidden", "true")
  }

  const attrs = Array.from(out, ([name, value]) => `${name}="${escapeHtml(value)}"`).join(" ")
  return `<svg ${attrs}>${body}</svg>`
}
