import { useEffect, useRef, useState } from "react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { IconGlyph, isColored } from "@/components/icon-glyph"
import { displayName, type Icon, type IconData, type Kind } from "@/lib/data"
import { cn } from "@/lib/utils"

const BATCH = 240

export function IconGrid({
  icons,
  data,
  kind,
  showSet,
  onSelect,
}: {
  icons: Icon[]
  data: IconData
  kind: Kind
  showSet: boolean
  onSelect: (icon: Icon) => void
}) {
  const brands = kind === "brands"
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
      <ul className={cn("grid gap-2", brands ? "grid-cols-[repeat(auto-fill,minmax(132px,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(104px,1fr))]")}>
        {icons.slice(0, count).map((icon) => {
          const label = data.sets.get(icon.set)?.label
          const name = displayName(icon, data)
          return (
            <li key={`${icon.set}/${icon.variant}/${icon.name}`}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => onSelect(icon)}
                    aria-label={`${name} (${label}, ${icon.variant})`}
                    className={cn(
                      "group bg-card hover:bg-accent focus-visible:ring-ring/50 flex w-full flex-col items-center justify-center gap-3 rounded-lg border px-2 transition-colors outline-none focus-visible:ring-[3px]",
                      brands ? "h-[124px]" : "h-[104px]"
                    )}
                  >
                    <IconGlyph icon={icon} data={data} colored={isColored(icon, kind)} className={cn("transition-transform group-hover:scale-110", brands && "size-9")} />
                    <span className={cn("text-muted-foreground group-hover:text-foreground w-full truncate text-center", brands ? "text-xs" : "font-mono text-[11px]")}>
                      {name}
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
