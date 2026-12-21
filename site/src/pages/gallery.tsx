import { SearchIcon } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CommandSearch, useCommandShortcut } from "@/components/command-search"
import { IconGrid } from "@/components/icon-grid"
import { IconSheet } from "@/components/icon-sheet"
import { SiteFooter, SiteHeader } from "@/components/site-header"
import { formatNumber, iconLink, kindOf, loadIconData, searchIcons, type Icon, type IconData, type IconSet, type Kind } from "@/lib/data"
import { href } from "@/lib/paths"

type State = { q: string; set: string; variant: string }

const COPY: Record<Kind, { title: string; lead: string; noun: [string, string]; placeholder: string; empty: string }> = {
  icons: {
    title: "Ícones",
    lead: "Lucide, Heroicons e Tabler. Clique em um ícone para ver o código e baixar o SVG.",
    noun: ["ícone", "ícones"],
    placeholder: "Filtrar por nome ou tag…",
    empty: "Os nomes são em inglês. Tente outro termo ou busque em todos os conjuntos.",
  },
  brands: {
    title: "Marcas",
    lead: "Logos de empresas, produtos e projetos, do theSVG, em cor e em uma cor só. Clique em um logo para ver o código.",
    noun: ["marca", "marcas"],
    placeholder: "Filtrar por marca ou categoria…",
    empty: "Tente o nome do produto, como “github”, ou uma categoria, como “database”.",
  },
}

const VARIANT_LABEL: Record<string, string> = { color: "Cor", mono: "Uma cor", light: "Fundo claro", dark: "Fundo escuro" }

function readUrl(sets: IconSet[]): State & { icon: string | null } {
  const p = new URLSearchParams(location.search)
  const set = sets.length === 1 ? sets[0] : sets.find((s) => s.id === p.get("set"))
  const variant = set && set.variants.includes(p.get("variant") ?? "") ? p.get("variant")! : set?.default_variant ?? ""
  return { q: p.get("q") ?? "", set: set?.id ?? "", variant, icon: p.get("icon") }
}

function writeUrl(state: State, data: IconData, icon: Icon | null, fixedSet: boolean) {
  const p = new URLSearchParams()
  if (state.q) p.set("q", state.q)
  if (state.set && !fixedSet) p.set("set", state.set)
  if (state.set && state.variant !== data.sets.get(state.set)?.default_variant) p.set("variant", state.variant)
  if (icon) p.set("icon", `${icon.set}/${icon.variant}/${icon.name}`)
  const qs = p.toString()
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname)
}

export function GalleryPage({ kind }: { kind: Kind }) {
  const copy = COPY[kind]
  const [data, setData] = useState<IconData | null>(null)
  const [error, setError] = useState(false)
  const [state, setState] = useState<State>({ q: "", set: "", variant: "" })
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Icon | null>(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  useCommandShortcut(setCmdOpen)

  const sets = useMemo(() => (data ? [...data.sets.values()].filter((s) => s.kind === kind) : []), [data, kind])
  const fixedSet = sets.length === 1

  useEffect(() => {
    loadIconData()
      .then((d) => {
        const initial = readUrl([...d.sets.values()].filter((s) => s.kind === kind))
        setData(d)
        setState({ q: initial.q, set: initial.set, variant: initial.variant })
        setQuery(initial.q)
        if (initial.icon) {
          const [set, variant, name] = initial.icon.split("/")
          setSelected(d.icons.find((i) => i.set === set && i.variant === variant && i.name === name) ?? null)
        }
      })
      .catch(() => setError(true))
  }, [kind])

  useEffect(() => {
    const t = setTimeout(() => setState((s) => (s.q === query ? s : { ...s, q: query })), 100)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    if (data) writeUrl(state, data, selected, fixedSet)
  }, [state, data, selected, fixedSet])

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

  const results = useMemo(() => (data ? searchIcons(data, state.q, state.set, state.variant, Infinity, kind) : []), [data, state, kind])

  const selectSet = useCallback(
    (id: string) => setState((s) => ({ ...s, set: id === "all" ? "" : id, variant: id === "all" ? "" : data?.sets.get(id)?.default_variant ?? "" })),
    [data]
  )

  const openIcon = (icon: Icon) => {
    if (data && kindOf(icon, data) !== kind) location.href = href(iconLink(icon, data))
    else setSelected(icon)
  }

  const currentSet = state.set ? data?.sets.get(state.set) : undefined
  const total = data ? data.icons.filter((i) => data.sets.get(i.set)?.kind === kind && i.variant === data.sets.get(i.set)?.default_variant).length : 0

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader page={kind} version={data?.version} onSearch={() => setCmdOpen(true)} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
        <section className="flex flex-col gap-2 pt-10 pb-6 md:pt-14">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            {copy.title}
            {total > 0 && <span className="text-muted-foreground ml-3 font-mono text-base font-normal tabular-nums">{formatNumber(total)}</span>}
          </h1>
          <p className="text-muted-foreground max-w-2xl text-balance">{copy.lead}</p>
        </section>

        <section aria-label={copy.title} className="space-y-4">
          <div className="bg-background/95 sticky top-14 z-30 -mx-4 flex flex-col gap-3 border-b px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:flex-row lg:items-center">
            <div className="relative w-full lg:max-w-sm">
              <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.placeholder}
                aria-label={`Filtrar ${copy.noun[1]}`}
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {!fixedSet && (
                <Tabs value={state.set || "all"} onValueChange={selectSet}>
                  <TabsList>
                    <TabsTrigger value="all">Todos</TabsTrigger>
                    {sets.map((s) => (
                      <TabsTrigger key={s.id} value={s.id}>{s.label.replace(" Icons", "")}</TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              )}
              {currentSet && currentSet.variants.length > 1 && (
                <ToggleGroup
                  type="single"
                  value={state.variant}
                  onValueChange={(v) => v && setState((s) => ({ ...s, variant: v }))}
                  aria-label="Variante"
                >
                  {currentSet.variants.map((v) => (
                    <ToggleGroupItem key={v} value={v} className={kind === "brands" ? "h-8 px-3 text-xs" : "h-8 font-mono text-xs"}>
                      {kind === "brands" ? VARIANT_LABEL[v] ?? v : v}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              )}
            </div>
            <p className="text-muted-foreground text-sm lg:ml-auto" aria-live="polite">
              {data ? `${formatNumber(results.length)} ${results.length === 1 ? copy.noun[0] : copy.noun[1]}` : error ? "" : "Carregando…"}
            </p>
          </div>

          {kind === "brands" && currentSet && (state.variant === "light" || state.variant === "dark") && (
            <p className="text-muted-foreground text-sm">
              Só algumas marcas têm versões próprias para fundo claro e escuro. As outras ficam bem em qualquer fundo com <code className="font-mono">variant: :color</code>.
            </p>
          )}

          {error && <p className="text-muted-foreground py-16 text-center">Não foi possível carregar a lista. Recarregue a página.</p>}

          {data && results.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
              <p className="font-medium">Nada encontrado para “{state.q}”.</p>
              <p className="text-muted-foreground text-sm">{copy.empty}</p>
              {state.set && !fixedSet && (
                <Button variant="outline" size="sm" onClick={() => selectSet("all")}>Buscar em todos os conjuntos</Button>
              )}
            </div>
          )}

          {data && results.length > 0 && <IconGrid icons={results} data={data} kind={kind} showSet={!state.set} onSelect={setSelected} />}
        </section>
      </main>

      <SiteFooter />

      {data && <IconSheet icon={selected} data={data} onOpenChange={(open) => !open && setSelected(null)} />}
      <CommandSearch open={cmdOpen} onOpenChange={setCmdOpen} data={data} onSelect={openIcon} />
    </div>
  )
}
