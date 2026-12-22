import { ChevronLeftIcon, ChevronRightIcon, MenuIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { DOC_GROUPS, DOC_PAGES, docHref, type DocPage } from "@/docs/pages"
import { href } from "@/lib/paths"
import { cn } from "@/lib/utils"

function DocsNav({ current, onNavigate }: { current: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Documentação" className="flex flex-col gap-6 text-sm">
      {DOC_GROUPS.map((group) => (
        <div key={group} className="flex flex-col gap-1">
          <p className="mb-1 px-2 text-xs font-medium tracking-wide text-muted-foreground/80 uppercase">{group}</p>
          {DOC_PAGES.filter((p) => p.group === group).map((p) => (
            <a
              key={p.slug}
              href={href(docHref(p.slug))}
              onClick={onNavigate}
              aria-current={p.slug === current ? "page" : undefined}
              className={cn(
                "rounded-md px-2 py-1.5 transition-colors",
                p.slug === current ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              )}
            >
              {p.title}
            </a>
          ))}
        </div>
      ))}
    </nav>
  )
}

type TocItem = { id: string; text: string; level: number }

function useToc(deps: unknown) {
  const [items, setItems] = useState<TocItem[]>([])
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const headings = [...document.querySelectorAll<HTMLElement>("article [data-toc]")]
    setItems(headings.map((h) => ({ id: h.id, text: h.textContent ?? "", level: h.dataset.level === "3" ? 3 : 2 })))
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: "-80px 0px -70% 0px" }
    )
    headings.forEach((h) => io.observe(h))
    return () => io.disconnect()
  }, [deps])

  return { items, active }
}

export function DocsLayout({ page, children, ready }: { page: DocPage; children: React.ReactNode; ready: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { items, active } = useToc(ready)
  const index = DOC_PAGES.findIndex((p) => p.slug === page.slug)
  const prev = DOC_PAGES[index - 1]
  const next = DOC_PAGES[index + 1]

  return (
    <div className="mx-auto grid w-full max-w-7xl flex-1 gap-10 px-4 sm:px-6 md:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_200px]">
      <aside className="hidden md:block">
        <div className="sticky top-14 -ml-2 max-h-[calc(100svh-3.5rem)] overflow-y-auto py-8">
          <DocsNav current={page.slug} />
        </div>
      </aside>

      <div className="min-w-0 py-8">
        <div className="mb-6 flex items-center gap-2 md:hidden">
          <Button variant="outline" size="sm" onClick={() => setMenuOpen(true)}>
            <MenuIcon /> Menu
          </Button>
          <span className="text-muted-foreground truncate text-sm">{page.group} / {page.title}</span>
        </div>

        <article className="max-w-3xl">
          <p className="text-muted-foreground mb-2 text-sm">{page.group}</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{page.title}</h1>
          <p className="text-muted-foreground mt-3 text-lg text-balance">{page.description}</p>
          {items.length > 1 && (
            <details className="group mt-6 rounded-lg border text-sm xl:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 font-medium [&::-webkit-details-marker]:hidden">
                Nesta página <ChevronRightIcon className="text-muted-foreground size-4 transition-transform group-open:rotate-90" />
              </summary>
              <ul className="space-y-2 border-t px-4 py-3">
                {items.map((item) => (
                  <li key={item.id} className={item.level === 3 ? "pl-4" : undefined}>
                    <a href={`#${item.id}`} className="text-muted-foreground hover:text-foreground">{item.text}</a>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="mt-10">{children}</div>
        </article>

        <nav aria-label="Páginas vizinhas" className="mt-16 flex max-w-3xl items-center justify-between gap-4 border-t pt-6">
          {prev ? (
            <Button variant="outline" asChild className="h-auto flex-col items-start gap-0.5 py-2">
              <a href={href(docHref(prev.slug))}>
                <span className="text-muted-foreground flex items-center gap-1 text-xs"><ChevronLeftIcon className="size-3" /> Anterior</span>
                <span>{prev.title}</span>
              </a>
            </Button>
          ) : <span />}
          {next && (
            <Button variant="outline" asChild className="ml-auto h-auto flex-col items-end gap-0.5 py-2">
              <a href={href(docHref(next.slug))}>
                <span className="text-muted-foreground flex items-center gap-1 text-xs">Próxima <ChevronRightIcon className="size-3" /></span>
                <span>{next.title}</span>
              </a>
            </Button>
          )}
        </nav>
      </div>

      <aside className="hidden xl:block">
        {items.length > 0 && (
          <div className="sticky top-14 py-8 text-sm">
            <p className="mb-3 font-medium">Nesta página</p>
            <ul className="flex flex-col gap-2 border-l">
              {items.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={cn(
                      "-ml-px block border-l py-0.5 transition-colors",
                      item.level === 3 ? "pl-6" : "pl-3",
                      active === item.id ? "border-foreground text-foreground font-medium" : "text-muted-foreground hover:text-foreground border-transparent"
                    )}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Documentação</SheetTitle>
          </SheetHeader>
          <div className="px-2 pb-6">
            <DocsNav current={page.slug} onNavigate={() => setMenuOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
