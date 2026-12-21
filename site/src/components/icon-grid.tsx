import { useEffect, useRef, useState } from "react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { IconGlyph } from "@/components/icon-glyph"
import type { Icon, IconData } from "@/lib/data"

const BATCH = 240

export function IconGrid({ icons, data, showSet, onSelect }: { icons: Icon[]; data: IconData; showSet: boolean; onSelect: (icon: Icon) => void }) {
  const [count, setCount] = useState(BATCH)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => setCount(BATCH), [icons])

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setCount((c) => Math.min(c + BATCH, icons.length))
      },
      { rootMargin: "800px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [icons])

  return (
    <>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
        {icons.slice(0, count).map((icon) => {
          const label = data.sets.get(icon.set)?.label
          return (
            <li key={`${icon.set}/${icon.variant}/${icon.name}`}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => onSelect(icon)}
                    aria-label={`${icon.name} (${label}, ${icon.variant})`}
                    className="group bg-card hover:bg-accent focus-visible:ring-ring/50 flex h-[104px] w-full flex-col items-center justify-center gap-3 rounded-lg border px-2 transition-colors outline-none focus-visible:ring-[3px]"
                  >
                    <IconGlyph icon={icon} className="transition-transform group-hover:scale-110" />
                    <span className="text-muted-foreground group-hover:text-foreground w-full truncate text-center font-mono text-[11px]">
                      {icon.name}
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <span className="font-mono">{icon.name}</span>
                  {showSet && <span className="opacity-70"> · {label}</span>}
                </TooltipContent>
              </Tooltip>
            </li>
          )
        })}
      </ul>
      <div ref={sentinel} aria-hidden="true" className="h-px" />
    </>
  )
}
