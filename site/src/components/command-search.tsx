import { useEffect, useMemo, useState } from "react"

import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { IconGlyph } from "@/components/icon-glyph"
import { searchIcons, type Icon, type IconData } from "@/lib/data"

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

  const results = useMemo(() => {
    if (!data || !query.trim()) return []
    return searchIcons(data, query, "", "", 40)
  }, [data, query])

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false} title="Buscar ícones">
      <CommandInput placeholder="Buscar ícone pelo nome ou tag…" value={query} onValueChange={setQuery} />
      <CommandList>
        {query.trim() && <CommandEmpty>Nenhum ícone com esse nome.</CommandEmpty>}
        {!query.trim() && <p className="text-muted-foreground py-6 text-center text-sm">Digite o nome de um ícone, em inglês: heart, user, arrow…</p>}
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
