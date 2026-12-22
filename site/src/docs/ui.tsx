import { InfoIcon, TriangleAlertIcon } from "lucide-react"
import { createContext, useContext } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/code-block"
import { IconGlyph } from "@/components/icon-glyph"
import type { Example as ExampleData } from "@/lib/data"
import type { Lang } from "@/lib/highlight"
import { cn } from "@/lib/utils"

export const ExamplesContext = createContext<Record<string, ExampleData> | null>(null)

export function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} data-toc className="mt-12 scroll-mt-24 border-b pb-2 text-2xl font-semibold tracking-tight first:mt-0">
      <a href={`#${id}`} className="no-underline">{children}</a>
    </h2>
  )
}

export function H3({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h3 id={id} data-toc data-level="3" className="mt-8 scroll-mt-24 text-lg font-semibold tracking-tight">
      <a href={`#${id}`}>{children}</a>
    </h3>
  )
}

export function P({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("leading-7 [&:not(:first-child)]:mt-4", className)}>{children}</p>
}

export function C({ children }: { children: React.ReactNode }) {
  return <code className="bg-muted relative rounded px-[0.3rem] py-[0.15rem] font-mono text-[0.85em] break-words">{children}</code>
}

export function A({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} className="text-foreground font-medium underline underline-offset-4">{children}</a>
}

export function UL({ children }: { children: React.ReactNode }) {
  return <ul className="my-4 ml-6 list-disc space-y-2 [&>li]:leading-7">{children}</ul>
}

export function Table({ head, rows }: { head: React.ReactNode[]; rows: React.ReactNode[][] }) {
  return (
    <div className="my-6 w-full overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>{head.map((h, i) => <th key={i} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t">
              {r.map((c, j) => <td key={j} className="px-4 py-2.5 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Callout({ children, kind = "info", title }: { children: React.ReactNode; kind?: "info" | "warning"; title?: string }) {
  const Icon = kind === "warning" ? TriangleAlertIcon : InfoIcon
  return (
    <div className="bg-muted/40 my-6 flex gap-3 rounded-lg border px-4 py-3 text-sm">
      <Icon className={cn("mt-0.5 size-4 shrink-0", kind === "warning" ? "text-amber-500" : "text-muted-foreground")} />
      <div className="space-y-1 leading-6">
        {title && <p className="font-medium">{title}</p>}
        <div className="text-muted-foreground [&_code]:text-foreground">{children}</div>
      </div>
    </div>
  )
}

/** Plain code that is not run (shell commands, files the user writes). */
export function Code({ code, lang, title }: { code: string; lang: Lang; title?: string }) {
  return <CodeBlock code={code} lang={lang} title={title} className="my-4" />
}

/** The same thing in JavaScript, React and the CDN tag, for guides whose examples are in Ruby. */
export function Platforms({ js, react, cdn, children }: { js: string; react: string; cdn: string; children?: React.ReactNode }) {
  const tabs: [string, string, Lang][] = [["JS/TS", js, "tsx"], ["React", react, "tsx"], ["CDN", cdn, "html"]]
  return (
    <>
      <H2 id="outras-plataformas">Em JavaScript, React e CDN</H2>
      {children}
      <Tabs defaultValue="JS/TS" className="my-6">
        <TabsList>{tabs.map(([name]) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>
        {tabs.map(([name, code, lang]) => (
          <TabsContent key={name} value={name}><CodeBlock code={code} lang={lang} /></TabsContent>
        ))}
      </Tabs>
    </>
  )
}

/** Links to other pages, as cards. `glyph` is a Lucide or theSVG (mono) icon: "thesvg/react". */
export function Cards({ items }: { items: { href: string; title: string; text: string; glyph: string }[] }) {
  return (
    <ul className="my-6 grid gap-3 sm:grid-cols-2">
      {items.map(({ href, title, text, glyph }) => {
        const brand = glyph.startsWith("thesvg/")
        return (
          <li key={title}>
            <a
              href={href}
              className="bg-card hover:border-foreground/25 focus-visible:ring-ring/50 flex h-full gap-3 rounded-lg border p-4 transition-colors outline-none focus-visible:ring-[3px]"
            >
              <IconGlyph icon={{ name: glyph.replace("thesvg/", ""), set: brand ? "thesvg" : "lucide", variant: brand ? "mono" : "outline", tags: [] }} className="mt-0.5 size-5 shrink-0" />
              <span className="space-y-1">
                <span className="block text-sm font-medium">{title}</span>
                <span className="text-muted-foreground block text-sm">{text}</span>
              </span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

/** An example from site/examples.yml, rendered by the gem at build time. */
export function Example({ id, title }: { id: string; title?: string }) {
  const examples = useContext(ExamplesContext)
  const ex = examples?.[id]

  if (!examples) return <div className="bg-muted/40 my-6 h-48 animate-pulse rounded-lg border" />
  if (!ex) return <p className="text-destructive my-6 text-sm">Exemplo “{id}” não encontrado.</p>

  if (ex.lang === "ruby") {
    return <CodeBlock code={ex.code} lang="ruby" title={title} className="my-6" />
  }

  return (
    <Tabs defaultValue="preview" className="my-6 gap-0">
      <div className="flex items-center justify-between">
        <TabsList className="h-9">
          <TabsTrigger value="preview">Prévia</TabsTrigger>
          <TabsTrigger value="code">Código</TabsTrigger>
          <TabsTrigger value="html">HTML gerado</TabsTrigger>
        </TabsList>
        {title && <span className="text-muted-foreground hidden font-mono text-xs sm:inline">{title}</span>}
      </div>
      <TabsContent value="preview" className="mt-2">
        <div
          className="text-foreground flex min-h-44 items-center justify-center overflow-x-auto rounded-lg border bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] p-8 [&_svg]:shrink-0"
          dangerouslySetInnerHTML={{ __html: ex.html ?? "" }}
        />
      </TabsContent>
      <TabsContent value="code" className="mt-2">
        <CodeBlock code={ex.code} lang="erb" />
      </TabsContent>
      <TabsContent value="html" className="mt-2">
        <CodeBlock lang="html" code={ex.html ?? ""} className="[&_pre]:max-h-80 [&_pre]:whitespace-pre-wrap [&_pre]:break-all" />
      </TabsContent>
    </Tabs>
  )
}
