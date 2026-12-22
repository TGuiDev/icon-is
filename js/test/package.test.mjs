import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { build } from "esbuild"

import { SETS } from "../dist/sets.js"

const root = path.resolve(import.meta.dirname, "..")

// A project outside js/ with the package linked in, as a user would have it.
const project = fs.mkdtempSync(path.join(os.tmpdir(), "icon-is-"))
fs.mkdirSync(path.join(project, "node_modules"))
fs.symlinkSync(root, path.join(project, "node_modules/icon-is"))
for (const dep of ["react", "react-dom", "@types"]) fs.symlinkSync(path.join(root, "node_modules", dep), path.join(project, "node_modules", dep))
test.after(() => fs.rmSync(project, { recursive: true }))

const bundle = async (contents) => {
  const out = await build({ stdin: { contents, resolveDir: project }, bundle: true, minify: true, write: false, format: "esm", external: ["react"] })
  return out.outputFiles[0].text
}

test("bundles carry only the imported icons", async () => {
  const js = await bundle(`import { svg } from "icon-is"; import { heart } from "icon-is/lucide"; console.log(svg(heart))`)
  assert.ok(js.length < 3000, `${js.length} bytes`)
  const react = await bundle(`import { Heart } from "icon-is/react/lucide"; console.log(Heart)`)
  assert.ok(react.length < 3000, `${react.length} bytes`)
})

const tsc = (code) => {
  fs.writeFileSync(path.join(project, "app.tsx"), code)
  const args = ["--noEmit", "--strict", "--jsx", "react-jsx", "--module", "esnext", "--moduleResolution", "bundler", "--target", "es2022", "app.tsx"]
  return spawnSync(path.join(root, "node_modules/.bin/tsc"), args, { cwd: project, encoding: "utf8" })
}

test("types accept valid code and refuse unknown icons", () => {
  const ok = tsc(`
    import { svg, type IconData } from "icon-is"
    import { heart, delete_ } from "icon-is/lucide"
    import { home } from "icon-is/heroicons/solid"
    import github from "icon-is/thesvg/color/github"
    import { Heart } from "icon-is/react/lucide"
    import { Bell } from "icon-is/react/tabler/filled"
    const all: IconData[] = [heart, delete_, home, github]
    export const out: string[] = all.map((i) => svg(i, { size: 20, class: ["a", { b: true }], title: "x", data: { a: 1 }, stroke_width: 2 }))
    export const el = <><Heart size={20} className="x" strokeWidth={1.5} /><Bell title="Sino" /></>
  `)
  assert.equal(ok.status, 0, ok.stdout)
  const bad = tsc(`import { hart } from "icon-is/lucide"; console.log(hart)`)
  assert.notEqual(bad.status, 0)
  assert.match(bad.stdout, /hart/)
})

test("every set and variant is exported, and licenses ship", () => {
  const expected = {}
  for (const [set, { variants, default: main }] of Object.entries(SETS)) {
    for (const [id, file] of [[set, main], ...variants.map((v) => [`${set}/${v}`, v])]) {
      expected[`icon-is/${id}`] = `dist/icons/${set}/${file}.js`
      expected[`icon-is/react/${id}`] = `dist/react/${set}/${file}.js`
    }
  }
  const code = `console.log(JSON.stringify(${JSON.stringify(Object.keys(expected))}.map((id) => import.meta.resolve(id))))`
  const files = JSON.parse(execFileSync("node", ["--input-type=module", "-e", code], { cwd: project, encoding: "utf8" }))
  Object.values(expected).forEach((file, i) => {
    assert.ok(files[i].endsWith(file), files[i])
    assert.ok(fs.existsSync(path.join(root, file)), file)
  })
  for (const set of Object.keys(SETS)) {
    assert.ok(fs.existsSync(path.join(root, `dist/icons/${set}/LICENSE`)))
  }
  assert.ok(fs.existsSync(path.join(root, "dist/icons/thesvg/meta.json")))
})
