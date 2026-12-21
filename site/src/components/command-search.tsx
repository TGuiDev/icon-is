import { useEffect, useMemo, useState } from "react"

import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { IconGlyph } from "@/components/icon-glyph"
import { FileTextIcon } from "lucide-react"

import { DOC_PAGES, docHref } from "@/docs/pages"
import { searchIcons, type Icon, type IconData } from "@/lib/data"
import { href } from "@/lib/paths"

export function CommandSearch({
  open,
  onOpenChange,
  data,
  onSelect,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: IconData | null
  onSelect: (icon: Icon) => void
}) {
  const [query, setQuery] = useState("")
  useEffect(() => {
    if (!open) setQuery("")
  }, [open])

  const pages = useMemo(() => {
    const q = query.trim().toLowerCase()
    return DOC_PAGES.filter((p) => !q || p.title.toLowerCase().includes(q) || p.group.toLowerCase().includes(q)).slice(0, q ? 5 : 6)
  }, [query])

  const results = useMemo(() => {
    if (!data || !query.trim()) return []
    return searchIcons(data, query, "", "", 40)
  }, [data, query])

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false} title="Buscar ícones">
      <CommandInput placeholder="Buscar ícones ou páginas da documentação…" value={query} onValueChange={setQuery} />
      <CommandList>
        {query.trim() && <CommandEmpty>Nada encontrado.</CommandEmpty>}
        {pages.length > 0 && (
          <CommandGroup heading="Documentação">
            {pages.map((p) => (
              <CommandItem key={p.slug} value={`doc:${p.slug}`} onSelect={() => (location.href = href(docHref(p.slug)))}>
                <FileTextIcon className="text-muted-foreground" />
                <span>{p.title}</span>
                <span className="text-muted-foreground ml-auto text-xs">{p.group}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {results.length > 0 && (
          <CommandGroup heading="Ícones">
            {results.map((icon) => (
              <CommandItem
                key={`${icon.set}/${icon.variant}/${icon.name}`}
                value={`${icon.set}/${icon.variant}/${icon.name}`}
                onSelect={() => {
                  onOpenChange(false)
                  onSelect(icon)
                }}
              >
                <IconGlyph icon={icon} className="size-4" />
                <span className="font-mono">{icon.name}</span>
                <span className="text-muted-foreground ml-auto text-xs">{data?.sets.get(icon.set)?.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  )
}

/** ⌘K / Ctrl+K toggles the command search. */
export function useCommandShortcut(setOpen: (fn: (open: boolean) => boolean) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [setOpen])
}
