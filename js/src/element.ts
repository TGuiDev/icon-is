// The <icon-is> tag for pages without a build step. Loads each icon on demand.
import { packageBase } from "./base.js"
import { svg, type IconData, type SvgOptions } from "./render.js"
import { SETS } from "./sets.js"

const BASE = packageBase(import.meta.url)
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/

async function load(set: string, variant: string | null, name: string): Promise<IconData> {
  const info = Object.prototype.hasOwnProperty.call(SETS, set) ? SETS[set] : undefined
  if (!info) throw new Error(`unknown set "${set}"`)
  const chosen = variant || info.default
  if (!info.variants.includes(chosen)) throw new Error(`unknown variant "${chosen}" for ${set}`)
  // Checked before it becomes part of a URL: the page may take it from user input.
  if (!NAME.test(name)) throw new Error(`invalid name "${name}"`)
  try {
    return (await import(`${BASE}dist/icons/${set}/${chosen}/${name}.js`)).default
  } catch {
    throw new Error(`could not load "${name}" from ${set}/${chosen}`)
  }
}

class IconIsElement extends HTMLElement {
  static observedAttributes = ["name", "set", "variant", "size", "title", "stroke-width"]
  #latest = 0
  #queued = false

  connectedCallback() {
    this.#schedule()
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#schedule()
  }

  // Attributes changed together (name and set, say) make a single render.
  #schedule() {
    if (this.#queued) return
    this.#queued = true
    queueMicrotask(() => {
      this.#queued = false
      void this.#render()
    })
  }

  async #render() {
    const turn = ++this.#latest
    const name = this.getAttribute("name")
    let html = ""
    if (name) {
      try {
        const set = this.getAttribute("set") || "lucide"
        const icon = await load(set, this.getAttribute("variant"), name.toLowerCase().replace(/_/g, "-"))
        const options: SvgOptions = { size: this.getAttribute("size"), title: this.getAttribute("title") }
        const strokeWidth = this.getAttribute("stroke-width")
        if (strokeWidth) options["stroke-width"] = strokeWidth
        html = svg(icon, options)
      } catch (error) {
        console.warn(`<icon-is>: ${(error as Error).message}`)
      }
    }
    // A newer change may have started while this icon was loading.
    if (turn === this.#latest) this.innerHTML = html
  }
}

if (!customElements.get("icon-is")) customElements.define("icon-is", IconIsElement)
