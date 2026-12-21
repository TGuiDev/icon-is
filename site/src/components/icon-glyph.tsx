import { cn } from "@/lib/utils"
import { iconPath, type Icon } from "@/lib/data"

export function IconGlyph({ icon, className }: { icon: Icon; className?: string }) {
  const url = new URL(iconPath(icon), document.baseURI).href
  return <span aria-hidden="true" className={cn("icon-glyph inline-block size-6", className)} style={{ ["--src" as string]: `url("${url}")` }} />
}
