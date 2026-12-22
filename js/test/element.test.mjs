import assert from "node:assert/strict"
import test from "node:test"

// Just enough DOM for the element; the real browser check is done by hand.
const defined = new Map()
globalThis.HTMLElement = class {
  attrs = new Map()
  innerHTML = ""
  isConnected = true
  getAttribute(name) { return this.attrs.get(name) ?? null }
  set(name, value) { this.attrs.set(name, value); this.attributeChangedCallback() }
}
globalThis.customElements = { get: (n) => defined.get(n), define: (n, c) => defined.set(n, c) }

const { packageBase } = await import("../dist/base.js")
await import("../dist/element.js")
const IconIs = defined.get("icon-is")

const settle = () => new Promise((resolve) => setTimeout(resolve, 100))
const mount = async (attrs) => {
  const el = new IconIs()
  for (const [k, v] of Object.entries(attrs)) el.attrs.set(k, v)
  el.connectedCallback()
  await settle()
  return el
}

test("finds the package root on each CDN", () => {
  const cdn = "https://cdn.jsdelivr.net/npm/icon-is"
  assert.equal(packageBase(cdn), `${cdn}/`)
  assert.equal(packageBase(`${cdn}@0.1.0`), `${cdn}@0.1.0/`)
  assert.equal(packageBase(`${cdn}@0.1.0/dist/element.js`), `${cdn}@0.1.0/`)
  assert.equal(packageBase("https://unpkg.com/icon-is@0.1.0/dist/element.js?x=1"), "https://unpkg.com/icon-is@0.1.0/")
  assert.equal(packageBase("https://meu.site/vendor/icones/dist/element.js"), "https://meu.site/vendor/icones/")
})

test("renders with the default set and variant", async () => {
  const el = await mount({ name: "heart", size: "20", title: "a<b", "stroke-width": "1.5" })
  assert.match(el.innerHTML, /^<svg [^>]*width="20"/)
  assert.match(el.innerHTML, /stroke-width="1.5"/)
  assert.match(el.innerHTML, /<title>a&lt;b<\/title>/)
  assert.match((await mount({ name: "github", set: "thesvg", variant: "mono" })).innerHTML, /^<svg/)
  assert.match((await mount({ name: "arrow_right" })).innerHTML, /^<svg/)
})

test("the last name wins when it changes while loading", async () => {
  const el = new IconIs()
  el.attrs.set("name", "heart")
  el.connectedCallback()
  await Promise.resolve() // the first render has started
  el.set("name", "house")
  await settle()
  const house = await mount({ name: "house" })
  assert.equal(el.innerHTML, house.innerHTML)
})

test("bad names, sets and variants warn and render nothing", async (t) => {
  const warn = t.mock.method(console, "warn", () => {})
  const bad = [{ name: "nao-existe" }, { name: "../../index" }, { name: "heart", set: "constructor" }, { name: "heart", variant: "solid" }]
  for (const attrs of bad) assert.equal((await mount(attrs)).innerHTML, "")
  assert.equal(warn.mock.callCount(), bad.length)
})

test("attributes changed together make a single render", async (t) => {
  const warn = t.mock.method(console, "warn", () => {})
  const el = await mount({ name: "heart" })
  el.set("name", "github")
  el.set("set", "thesvg")
  el.set("variant", "mono")
  await settle()
  assert.match(el.innerHTML, /^<svg/)
  assert.equal(warn.mock.callCount(), 0)
})

test("a failed change clears the previous icon", async (t) => {
  t.mock.method(console, "warn", () => {})
  const el = await mount({ name: "heart" })
  el.set("name", "nao-existe")
  await settle()
  assert.equal(el.innerHTML, "")
})
