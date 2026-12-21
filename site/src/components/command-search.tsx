import { useEffect, useMemo, useState } from "react"

import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { IconGlyph, isColored } from "@/components/icon-glyph"
import { FileTextIcon } from "lucide-react"

import { DOC_PAGES, docHref } from "@/docs/pages"
import { displayName, searchIcons, type Icon, type IconData, type Kind } from "@/lib/data"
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

  const groups = useMemo(() => {
    if (!data || !query.trim()) return []
    const kinds: [Kind, string][] = [["icons", "Ícones"], ["brands", "Marcas"]]
    return kinds.map(([kind, heading]) => ({ kind, heading, icons: searchIcons(data, query, "", "", 24, kind) })).filter((g) => g.icons.length > 0)
  }, [data, query])

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false} title="Buscar ícones e marcas">
      <CommandInput placeholder="Buscar ícones, marcas ou páginas da documentação…" value={query} onValueChange={setQuery} />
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
        {data &&
          groups.map((group) => (
            <CommandGroup key={group.kind} heading={group.heading}>
              {group.icons.map((icon) => (
                <CommandItem
                  key={`${icon.set}/${icon.variant}/${icon.name}`}
                  value={`${icon.set}/${icon.variant}/${icon.name}`}
                  onSelect={() => {
                    onOpenChange(false)
                    onSelect(icon)
                  }}
                >
                  <IconGlyph icon={icon} data={data} colored={isColored(icon, group.kind)} className="size-4" />
                  <span className={group.kind === "icons" ? "font-mono" : undefined}>{displayName(icon, data)}</span>
                  <span className="text-muted-foreground ml-auto text-xs">{data.sets.get(icon.set)?.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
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
