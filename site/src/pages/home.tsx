import { ArrowRightIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/code-block"
import { CommandSearch, useCommandShortcut } from "@/components/command-search"
import { IconGlyph } from "@/components/icon-glyph"
import { LiveHelper } from "@/components/live-helper"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { Example, ExamplesContext } from "@/docs/ui"
import { docHref } from "@/docs/pages"
import { formatNumber, iconLink, loadExamples, loadIconData, type Example as ExampleData, type Icon, type IconData, type Kind } from "@/lib/data"
import { href } from "@/lib/paths"

// Old gallery links (?q=…&icon=…) pointed at the home page.
function redirectLegacyGallery() {
  const p = new URLSearchParams(location.search)
  if (!p.has("q") && !p.has("icon") && !p.has("set")) return false
  const brands = p.get("set") === "thesvg" || p.get("icon")?.startsWith("thesvg/")
  location.replace(href(`${brands ? "marcas" : "icones"}.html${location.search}`))
  return true
}

const ICON_WALL: [string, string, string?][] = [
  ["heart", "lucide"], ["home", "heroicons"], ["bell", "tabler", "filled"], ["search", "lucide"], ["calendar", "heroicons"],
  ["camera", "tabler"], ["mail", "lucide"], ["star", "heroicons", "solid"], ["cloud", "tabler"], ["settings", "lucide"],
  ["user", "heroicons"], ["map-pin", "tabler"], ["bookmark", "lucide"], ["bolt", "heroicons", "solid"], ["music", "tabler"],
  ["shopping-cart", "lucide"], ["chat-bubble-left", "heroicons"], ["lock", "tabler", "filled"], ["image", "lucide"], ["globe-alt", "heroicons"],
  ["code", "tabler"], ["rocket", "lucide"], ["fire", "heroicons", "solid"], ["coffee", "tabler"], ["sun", "lucide"],
  ["moon", "heroicons"], ["umbrella", "tabler"], ["trash-2", "lucide"], ["gift", "heroicons"], ["plane", "tabler"],
  ["leaf", "lucide"], ["puzzle-piece", "heroicons", "solid"], ["brand-ruby", "tabler"], ["terminal", "lucide"], ["key", "heroicons"],
  ["headphones", "tabler"], ["zap", "lucide"], ["light-bulb", "heroicons"], ["bike", "tabler"], ["palette", "lucide"],
  ["anchor", "lucide"], ["cube", "heroicons"], ["flag", "tabler"], ["feather", "lucide"],
]

const BRAND_WALL = [
  "ruby", "ruby-on-rails", "github", "postgresql", "redis", "docker", "stripe", "figma", "slack", "discord",
  "shopify", "heroku", "vercel", "notion", "linear", "spotify", "google", "apple", "hotwire", "turbo",
  "rubygems", "sentry", "cloudflare", "kubernetes", "mysql", "sqlite", "mongodb", "elasticsearch", "nginx", "aws",
  "gitlab", "bitbucket", "jira", "trello", "dropbox", "zoom", "whatsapp", "telegram", "youtube", "twitch",
  "npm", "nodejs", "python", "go", "rust", "typescript", "javascript", "react", "vuejs", "svelte",
]

function useData() {
  const [data, setData] = useState<IconData | null>(null)
  const [examples, setExamples] = useState<Record<string, ExampleData> | null>(null)
  useEffect(() => {
    loadIconData().then(setData).catch(() => {})
    loadExamples().then(setExamples).catch(() => setExamples({}))
  }, [])
  return { data, examples }
}

function Wall({ data, kind }: { data: IconData; kind: Kind }) {
  const icons = useMemo(() => {
    const index = new Map(data.icons.map((i) => [`${i.set}/${i.variant}/${i.name}`, i]))
    const picks: (Icon | undefined)[] =
      kind === "icons"
        ? ICON_WALL.map(([name, set, variant]) => index.get(`${set}/${variant ?? data.sets.get(set)?.default_variant}/${name}`))
        : BRAND_WALL.map((name) => index.get(`thesvg/color/${name}`))
    return picks.filter((i): i is Icon => !!i).slice(0, 40)
  }, [data, kind])

  return (
    <ul className="grid grid-cols-8 gap-x-2 gap-y-4 sm:gap-y-5" aria-hidden="true">
      {icons.map((icon, n) => (
        <li key={`${icon.set}/${icon.name}`} className="grid place-items-center" style={{ animationDelay: `${n * 12}ms` }}>
          <IconGlyph icon={icon} data={data} colored={kind === "brands"} className="size-6 transition-transform duration-200 group-hover:scale-110 sm:size-7" />
        </li>
      ))}
    </ul>
  )
}

function CollectionCard({ data, kind }: { data: IconData; kind: Kind }) {
  const count = data.icons.filter((i) => data.sets.get(i.set)?.kind === kind && i.variant === data.sets.get(i.set)?.default_variant).length
  const icons = kind === "icons"
  return (
    <a
      href={href(icons ? "icones.html" : "marcas.html")}
      className="group bg-card hover:border-foreground/25 focus-visible:ring-ring/50 flex flex-col gap-8 rounded-xl border p-6 transition-colors outline-none focus-visible:ring-[3px] sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h3 className="text-xl font-semibold tracking-tight">
            {icons ? "Ícones" : "Marcas"} <span className="text-muted-foreground ml-1 font-mono text-sm font-normal tabular-nums">{formatNumber(count)}</span>
          </h3>
          <p className="text-muted-foreground text-sm">
            {icons
              ? "Lucide, Heroicons e Tabler. Traço ou preenchido, sempre na cor do texto."
              : "Logos do theSVG em cor, ou em uma cor só para combinar com o resto da página."}
          </p>
        </div>
        <ArrowRightIcon className="text-muted-foreground group-hover:text-foreground mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </div>
      <Wall data={data} kind={kind} />
    </a>
  )
}

const FACTS: [string, string, string, string][] = [
  ["A cor vem do CSS", "Os ícones usam currentColor. Uma classe como text-red-500 no ícone ou no elemento pai já muda a cor.", "palette", "tamanho-e-cor"],
  ["Nada para carregar", "Sem fonte de ícones, sem JavaScript e sem pedido extra: o SVG vai dentro do HTML que o Rails já está enviando.", "zap", "index"],
  ["Tudo dentro da gem", "Os SVGs estão na gem. Nada vem de uma CDN, e o deploy funciona sem internet.", "package", "instalacao"],
  ["Erros que dizem o que fazer", "Um nome errado levanta um erro com sugestão. Em produção, vira um comentário no HTML e a página não cai.", "circle-alert", "icone-inexistente"],
]

const DEMOS: [string, string, string][] = [
  ["rails-link", "Ícone e texto no mesmo link", "Funciona dentro de link_to, button_to e qualquer helper com bloco."],
  ["brands-login", "Logo da marca, em uma cor", "Com variant: :mono o logo segue a cor do botão, como os outros ícones."],
  ["a11y-title", "Ícone com significado", "Passe title: e o SVG ganha role=\"img\" e um <title> para leitores de tela."],
]

export function HomePage() {
  const [redirecting] = useState(redirectLegacyGallery)
  const { data, examples } = useData()
  const [cmdOpen, setCmdOpen] = useState(false)
  useCommandShortcut(setCmdOpen)

  if (redirecting) return null

  const iconCount = data ? data.icons.filter((i) => data.sets.get(i.set)?.kind === "icons" && i.variant === data.sets.get(i.set)?.default_variant).length : 0
  const brandCount = data ? data.icons.filter((i) => data.sets.get(i.set)?.kind === "brands" && i.variant === data.sets.get(i.set)?.default_variant).length : 0

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader page="home" version={data?.version} onSearch={() => setCmdOpen(true)} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
        <section className="grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div className="flex flex-col items-start gap-6">
            <p className="text-muted-foreground font-mono text-xs">gem icon_is · Ruby 3.1+ · Rails, Phlex, ViewComponent</p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
              Ícones e logos no seu HTML com uma linha de Ruby.
            </h1>
            <p className="text-muted-foreground max-w-xl text-lg text-pretty">
              {iconCount ? formatNumber(iconCount) : "Milhares de"} ícones de Lucide, Heroicons e Tabler e{" "}
              {brandCount ? formatNumber(brandCount) : "milhares de"} logos de marcas, como SVG inline. Sem fonte de ícones, sem JavaScript e sem
              CDN.
            </p>
            <p className="text-muted-foreground text-sm">
              Também para{" "}
              <a className="text-foreground underline underline-offset-4" href={href(docHref("javascript"))}>JavaScript e TypeScript</a>,{" "}
              <a className="text-foreground underline underline-offset-4" href={href(docHref("react"))}>React</a> e{" "}
              <a className="text-foreground underline underline-offset-4" href={href(docHref("cdn"))}>HTML via CDN</a>.
            </p>
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
              <CodeBlock code="bundle add icon_is" className="w-full sm:w-64" />
              <Button asChild size="lg">
                <a href={href("docs/")}>Ler a documentação</a>
              </Button>
            </div>
          </div>
          <LiveHelper data={data} />
        </section>

        <section aria-labelledby="acervo" className="py-10 md:py-14">
          <h2 id="acervo" className="mb-2 text-2xl font-semibold tracking-tight">Dois acervos, o mesmo helper</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">
            Escolha o conjunto com <code className="bg-muted text-foreground rounded px-1 py-0.5 font-mono text-[0.9em]">set:</code>. Na galeria, clique em
            qualquer um para copiar o código.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {data ? (
              <>
                <CollectionCard data={data} kind="icons" />
                <CollectionCard data={data} kind="brands" />
              </>
            ) : (
              <>
                <div className="bg-muted/40 h-80 animate-pulse rounded-xl border" />
                <div className="bg-muted/40 h-80 animate-pulse rounded-xl border" />
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="no-codigo" className="py-10 md:py-14">
          <h2 id="no-codigo" className="mb-2 text-2xl font-semibold tracking-tight">Do jeito que você já escreve views</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">
            Os exemplos abaixo foram gerados pela própria gem. Abra “HTML gerado” para ver o que vai para o navegador.
          </p>
          <ExamplesContext.Provider value={examples}>
            <div className="divide-y border-y">
              {DEMOS.map(([id, title, text]) => (
                <div key={id} className="grid gap-4 py-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
                  <div className="space-y-2 lg:pt-12">
                    <h3 className="font-semibold">{title}</h3>
                    <p className="text-muted-foreground text-sm text-pretty">{text}</p>
                  </div>
                  <div className="[&>div]:my-0">
                    <Example id={id} />
                  </div>
                </div>
              ))}
            </div>
          </ExamplesContext.Provider>
        </section>

        <section aria-labelledby="por-que" className="py-10 md:py-14">
          <h2 id="por-que" className="mb-8 text-2xl font-semibold tracking-tight">Por que SVG inline</h2>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {FACTS.map(([title, text, glyph, slug]) => (
              <div key={title} className="flex gap-4">
                <span className="bg-muted grid size-9 shrink-0 place-items-center rounded-lg">
                  <IconGlyph icon={{ name: glyph, set: "lucide", variant: "outline", tags: [] }} className="size-[18px]" />
                </span>
                <div className="space-y-1">
                  <dt className="font-medium">
                    <a href={href(docHref(slug))} className="hover:underline hover:underline-offset-4">{title}</a>
                  </dt>
                  <dd className="text-muted-foreground text-sm text-pretty">{text}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <section className="bg-muted/40 mt-6 flex flex-col items-start gap-6 rounded-2xl border px-6 py-10 sm:px-10 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight">Comece em um minuto</h2>
            <p className="text-muted-foreground">Adicione a gem, reinicie o servidor e escreva o primeiro ícone.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center md:w-auto">
            <CodeBlock code="bundle add icon_is" className="w-full sm:w-64" />
            <Button asChild variant="outline" size="lg">
              <a href={href(docHref("instalacao"))}>Instalação</a>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
      <CommandSearch open={cmdOpen} onOpenChange={setCmdOpen} data={data} onSelect={(icon) => data && (location.href = href(iconLink(icon, data)))} />
    </div>
  )
}
