import fs from "node:fs"
import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

import { DOC_PAGES } from "./src/docs/pages"

const dir = import.meta.dirname

// One small HTML shell per documentation page, written to site/docs/ (git-ignored).
function writeDocShells() {
  const template = fs.readFileSync(path.join(dir, "doc-page.html"), "utf8")
  const docsDir = path.join(dir, "docs")
  fs.rmSync(docsDir, { recursive: true, force: true })
  fs.mkdirSync(docsDir)
  const inputs: Record<string, string> = {}
  for (const page of DOC_PAGES) {
    const file = path.join(docsDir, `${page.slug}.html`)
    const html = template
      .replaceAll("%TITLE%", page.slug === "index" ? "Documentação — icon_is" : `${page.title} — icon_is`)
      .replaceAll("%DESCRIPTION%", page.description)
      .replaceAll("%SLUG%", page.slug)
    fs.writeFileSync(file, html)
    inputs[`docs-${page.slug}`] = file
  }
  return inputs
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(dir, "src") } },
  build: {
    outDir: path.resolve(dir, "../_site"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(dir, "index.html"),
        icones: path.resolve(dir, "icones.html"),
        marcas: path.resolve(dir, "marcas.html"),
        ...writeDocShells(),
      },
    },
  },
})
