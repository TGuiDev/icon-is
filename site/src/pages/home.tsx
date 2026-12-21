import { SearchIcon } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CodeBlock } from "@/components/code-block"
import { CommandSearch, useCommandShortcut } from "@/components/command-search"
import { IconGrid } from "@/components/icon-grid"
import { IconSheet } from "@/components/icon-sheet"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { formatNumber, loadIconData, searchIcons, type Icon, type IconData } from "@/lib/data"

type State = { q: string; set: string; variant: string }

function readUrl(data: IconData): State & { icon: string | null } {
  const p = new URLSearchParams(location.search)
  const set = data.sets.get(p.get("set") ?? "")
  const variant = set && set.variants.includes(p.get("variant") ?? "") ? p.get("variant")! : set?.default_variant ?? ""
  return { q: p.get("q") ?? "", set: set?.id ?? "", variant, icon: p.get("icon") }
}

function writeUrl(state: State, data: IconData, icon: Icon | null) {
  const p = new URLSearchParams()
  if (state.q) p.set("q", state.q)
  if (state.set) p.set("set", state.set)
  if (state.set && state.variant !== data.sets.get(state.set)?.default_variant) p.set("variant", state.variant)
  if (icon) p.set("icon", `${icon.set}/${icon.variant}/${icon.name}`)
  const qs = p.toString()
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname)
}

export function HomePage() {
  const [data, setData] = useState<IconData | null>(null)
  const [error, setError] = useState(false)
  const [state, setState] = useState<State>({ q: "", set: "", variant: "" })
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Icon | null>(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  useCommandShortcut(setCmdOpen)

  useEffect(() => {
    loadIconData()
      .then((d) => {
        const initial = readUrl(d)
        setData(d)
        setState({ q: initial.q, set: initial.set, variant: initial.variant })
        setQuery(initial.q)
        if (initial.icon) {
          const [set, variant, name] = initial.icon.split("/")
          setSelected(d.icons.find((i) => i.set === set && i.variant === variant && i.name === name) ?? null)
        }
      })
      .catch(() => setError(true))
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setState((s) => (s.q === query ? s : { ...s, q: query })), 100)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    if (data) writeUrl(state, data, selected)
  }, [state, data, selected])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName ?? ""
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !cmdOpen && !selected) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [cmdOpen, selected])

  const results = useMemo(() => (data ? searchIcons(data, state.q, state.set, state.variant) : []), [data, state])

  const selectSet = useCallback(
    (id: string) => setState((s) => ({ ...s, set: id === "all" ? "" : id, variant: id === "all" ? "" : data?.sets.get(id)?.default_variant ?? "" })),
    [data]
  )

  const total = data?.icons.length ?? 0
  const currentSet = state.set ? data?.sets.get(state.set) : undefined

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader page="icons" version={data?.version} onSearch={() => setCmdOpen(true)} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
        <section className="flex flex-col items-start gap-5 py-12 md:py-16">
          <a href="docs.html#conjuntos" className="bg-muted hover:bg-muted/70 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors">
            Lucide · Heroicons · Tabler
          </a>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Ícones SVG para Ruby e Rails
          </h1>
          <p className="text-muted-foreground max-w-2xl text-lg text-balance">
            {total ? formatNumber(total) : "Milhares de"} ícones prontos para usar com{" "}
            <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[0.9em] whitespace-nowrap">{'<%= icon "heart" %>'}</code>. SVG
            direto no HTML, sem fonte de ícones e sem JavaScript.
          </p>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
            <CodeBlock code="bundle add icon_is" className="w-full sm:w-72" />
            <Button asChild size="lg">
              <a href="docs.html">Ler a documentação</a>
            </Button>
          </div>
        </section>

        <section aria-label="Ícones" className="space-y-4">
          <div className="bg-background/95 sticky top-14 z-30 -mx-4 flex flex-col gap-3 border-b px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:flex-row lg:items-center">
            <div className="relative w-full lg:max-w-sm">
              <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar por nome ou tag…"
                aria-label="Filtrar ícones"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Tabs value={state.set || "all"} onValueChange={selectSet}>
                <TabsList>
                  <TabsTrigger value="all">Todos</TabsTrigger>
                  {data && [...data.sets.values()].map((s) => (
                    <TabsTrigger key={s.id} value={s.id}>{s.label.replace(" Icons", "")}</TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              {currentSet && currentSet.variants.length > 1 && (
                <ToggleGroup
                  type="single"
                  value={state.variant}
                  onValueChange={(v) => v && setState((s) => ({ ...s, variant: v }))}
                  aria-label="Variante"
                >
                  {currentSet.variants.map((v) => (
                    <ToggleGroupItem key={v} value={v} className="h-8 font-mono text-xs">
                      {v}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              )}
            </div>
            <p className="text-muted-foreground text-sm lg:ml-auto" aria-live="polite">
              {data ? `${formatNumber(results.length)} ${results.length === 1 ? "ícone" : "ícones"}` : error ? "" : "Carregando ícones…"}
            </p>
          </div>

          {error && (
            <p className="text-muted-foreground py-16 text-center">Não foi possível carregar a lista de ícones. Recarregue a página.</p>
          )}

          {data && results.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
              <p className="font-medium">Nenhum ícone encontrado para “{state.q}”.</p>
              <p className="text-muted-foreground text-sm">Os nomes são em inglês. Tente outro termo ou busque em todos os conjuntos.</p>
              {state.set && (
                <Button variant="outline" size="sm" onClick={() => selectSet("all")}>Buscar em todos os conjuntos</Button>
              )}
            </div>
          )}

          {data && results.length > 0 && <IconGrid icons={results} data={data} showSet={!state.set} onSelect={setSelected} />}
        </section>
      </main>

      <SiteFooter />

      {data && <IconSheet icon={selected} data={data} onOpenChange={(open) => !open && setSelected(null)} />}
      <CommandSearch open={cmdOpen} onOpenChange={setCmdOpen} data={data} onSelect={setSelected} />
    </div>
  )
}
