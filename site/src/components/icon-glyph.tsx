import { useState } from "react"

import { cn } from "@/lib/utils"
import { useBackdrop } from "@/lib/contrast"
import { iconPath, themedPaths, type Icon, type IconData } from "@/lib/data"
import { assetUrl } from "@/lib/paths"

/** A colored logo. Measured only once it loads, so logos off screen cost nothing. */
function Logo({ url, variant, className }: { url: string; variant: string; className?: string }) {
  const [loaded, setLoaded] = useState<string | null>(null)
  const checked = useBackdrop(loaded === url ? url : null, variant)
  // Until then, :light and :dark already go on the background they are made for.
  const initial = variant === "light" || variant === "dark" ? { "data-on-light": variant, "data-on-dark": variant } : {}
  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(url)}
      className={cn("logo-chip inline-block size-6 object-contain", className)}
      {...initial}
      {...checked}
    />
  )
}

/** Single-color icons are drawn as a CSS mask so they follow currentColor;
 *  colored logos are shown as they are. */
export function IconGlyph({ icon, colored = false, data, className }: { icon: Icon; colored?: boolean; data?: IconData | null; className?: string }) {
  const url = assetUrl(iconPath(icon))
  const themed = colored && data ? themedPaths(icon, data) : null
  if (themed) {
    // Brands whose main logo is white (or black) ship versions for each background.
    return (
      <>
        <Logo url={assetUrl(themed.light)} variant="color" className={cn("dark:hidden", className)} />
        <Logo url={assetUrl(themed.dark)} variant="color" className={cn("hidden dark:inline-block", className)} />
      </>
    )
  }
  if (colored) return <Logo url={url} variant={icon.variant} className={className} />
  return <span aria-hidden="true" className={cn("icon-glyph inline-block size-6", className)} style={{ ["--src" as string]: `url("${url}")` }} />
}

export const isColored = (icon: Icon, kind: string | undefined) => kind === "brands" && icon.variant !== "mono"
