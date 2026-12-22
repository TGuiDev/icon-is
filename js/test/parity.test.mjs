import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import test from "node:test"

import { svg } from "../dist/index.js"
import { exportName } from "../dist/names.js"
import { SETS } from "../dist/sets.js"

const script = new URL("parity.rb", import.meta.url).pathname
const gem = JSON.parse(execFileSync("ruby", [script], { maxBuffer: 1 << 28, encoding: "utf8" }))
const load = (id) => import(`../dist/icons/${id}.js`)

test("same version and sets as the gem", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  assert.equal(pkg.version, gem.version)
  assert.deepEqual(SETS, gem.sets)
})

test("every icon renders exactly like the gem", async () => {
  let total = 0
  for (const [set, { variants }] of Object.entries(SETS)) {
    for (const variant of variants) {
      const icons = await load(`${set}/${variant}`)
      const names = Object.keys(gem.icons).filter((id) => id.startsWith(`${set}/${variant}/`)).map((id) => id.split("/")[2])
      assert.equal(Object.keys(icons).length, names.length, `${set}/${variant}`)
      for (const name of names) {
        const md5 = createHash("md5").update(svg(icons[exportName(name)])).digest("hex")
        assert.equal(md5, gem.icons[`${set}/${variant}/${name}`], `${set}/${variant}/${name}`)
      }
      total += names.length
    }
  }
  assert.equal(total, Object.keys(gem.icons).length)
})

test("options render exactly like the gem", async () => {
  for (const { icon, options, svg: expected } of gem.cases) {
    assert.equal(svg((await load(icon)).default, options), expected, JSON.stringify(options))
  }
})

test("invalid attribute names are refused", async () => {
  const heart = (await load("lucide/outline/heart")).default
  assert.throws(() => svg(heart, { "x onload=alert(1)": "1" }), TypeError)
})
