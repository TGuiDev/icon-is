import { cn } from "@/lib/utils"
import { iconPath, type Icon } from "@/lib/data"
import { assetUrl } from "@/lib/paths"

export function IconGlyph({ icon, className }: { icon: Icon; className?: string }) {
  const url = assetUrl(iconPath(icon))
  return <span aria-hidden="true" className={cn("icon-glyph inline-block size-6", className)} style={{ ["--src" as string]: `url("${url}")` }} />
}
