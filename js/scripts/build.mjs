import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { build } from "esbuild"

const root = path.resolve(import.meta.dirname, "..")
process.chdir(root)

fs.rmSync("dist", { recursive: true, force: true })
execFileSync(path.join(root, "node_modules/.bin/tsc"), { stdio: "inherit" })
await import("./generate.mjs")
// A single file, so that it also works at the CDN's default URL.
await build({
  entryPoints: ["src/element.ts"], outfile: "dist/element.js",
  bundle: true, minify: true, format: "esm", target: "es2022", allowOverwrite: true,
})
fs.copyFileSync("../LICENSE.txt", "dist/LICENSE.txt")
