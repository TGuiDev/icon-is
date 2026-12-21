import { cn } from "@/lib/utils"
import { iconPath, themedPaths, type Icon, type IconData } from "@/lib/data"
import { assetUrl } from "@/lib/paths"

/** Single-color icons are drawn as a CSS mask so they follow currentColor;
 *  colored logos are shown as they are. */
export function IconGlyph({ icon, colored = false, data, className }: { icon: Icon; colored?: boolean; data?: IconData | null; className?: string }) {
  const url = assetUrl(iconPath(icon))
  const themed = colored && data ? themedPaths(icon, data) : null
  if (themed) {
    // Brands whose main logo is white (or black) ship versions for each background.
    const img = "inline-block size-6 object-contain"
    return (
      <>
        <img src={assetUrl(themed.light)} alt="" aria-hidden="true" loading="lazy" decoding="async" className={cn(img, "dark:hidden", className)} />
        <img src={assetUrl(themed.dark)} alt="" aria-hidden="true" loading="lazy" decoding="async" className={cn(img, "hidden dark:inline-block", className)} />
      </>
    )
  }
  if (colored) {
    return <img src={url} alt="" aria-hidden="true" loading="lazy" decoding="async" className={cn("inline-block size-6 object-contain", className)} />
  }
  return <span aria-hidden="true" className={cn("icon-glyph inline-block size-6", className)} style={{ ["--src" as string]: `url("${url}")` }} />
}

export const isColored = (icon: Icon, kind: string | undefined) => kind === "brands" && icon.variant !== "mono"
