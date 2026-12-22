import assert from "node:assert/strict"
import test from "node:test"
import { createElement, createRef } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { SETS } from "../dist/sets.js"
import { Heart } from "../dist/react/lucide/outline.js"

const html = (type, props) => renderToStaticMarkup(createElement(type, props))

test("renders with size, class and other props", () => {
  const out = html(Heart, { size: 20, className: "red", strokeWidth: 1.5, "data-x": "1" })
  assert.match(out, /^<svg [^>]*width="20" height="20"/)
  assert.match(out, /class="red"/)
  assert.match(out, /stroke-width="1.5"/)
  assert.match(out, /data-x="1"/)
  assert.match(out, /aria-hidden="true"/)
  assert.match(out, /<path d=/)
})

test("title makes the icon meaningful and is escaped", () => {
  const out = html(Heart, { title: "<b>oi" })
  assert.match(out, /role="img"/)
  assert.match(out, /<title>&lt;b&gt;oi<\/title>/)
  assert.doesNotMatch(out, /aria-hidden/)
  assert.doesNotMatch(html(Heart, { "aria-label": "x" }), /aria-hidden/)
})

test("has a display name and accepts a ref", () => {
  assert.equal(Heart.displayName, "Heart")
  assert.doesNotThrow(() => html(Heart, { ref: createRef() }))
})

test("every component renders without React warnings", async (t) => {
  const errors = t.mock.method(console, "error", () => {})
  for (const [set, { variants }] of Object.entries(SETS)) {
    for (const variant of variants) {
      const icons = await import(`../dist/react/${set}/${variant}.js`)
      for (const Icon of Object.values(icons)) html(Icon, {})
    }
  }
  assert.deepEqual(errors.mock.calls.map((c) => c.arguments.slice(0, 3)), [])
})
