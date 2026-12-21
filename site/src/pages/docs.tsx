import { useEffect, useState } from "react"

import { CommandSearch, useCommandShortcut } from "@/components/command-search"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { DOC_CONTENT } from "@/docs/content"
import { DocsLayout } from "@/docs/layout"
import { DOC_PAGES } from "@/docs/pages"
import { ExamplesContext } from "@/docs/ui"
import { loadExamples, loadIconData, type Example, type Icon, type IconData } from "@/lib/data"
import { href } from "@/lib/paths"

export function DocsPage({ slug }: { slug: string }) {
  const page = DOC_PAGES.find((p) => p.slug === slug) ?? DOC_PAGES[0]
  const [data, setData] = useState<IconData | null>(null)
  const [examples, setExamples] = useState<Record<string, Example> | null>(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  useCommandShortcut(setCmdOpen)

  useEffect(() => {
    loadIconData().then(setData).catch(() => {})
    loadExamples().then(setExamples).catch(() => setExamples({}))
  }, [])

  // Keep #anchors working once the examples have pushed the content down.
  useEffect(() => {
    if (examples && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [examples])

  const openIcon = (icon: Icon) => {
    location.href = href(`?q=${encodeURIComponent(icon.name)}&icon=${icon.set}/${icon.variant}/${icon.name}`)
  }
  const Content = DOC_CONTENT[page.slug]

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader page="docs" version={data?.version} onSearch={() => setCmdOpen(true)} />
      <ExamplesContext.Provider value={examples}>
        <DocsLayout page={page} ready={!!examples && !!data}>
          <Content data={data} />
        </DocsLayout>
      </ExamplesContext.Provider>
      <SiteFooter />
      <CommandSearch open={cmdOpen} onOpenChange={setCmdOpen} data={data} onSelect={openIcon} />
    </div>
  )
}
