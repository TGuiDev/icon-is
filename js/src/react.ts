import { createElement, forwardRef, type ForwardRefExoticComponent, type RefAttributes, type SVGProps } from "react"

import { DEFAULT_SIZE, escapeHtml, type IconData } from "./render.js"

export type { IconData } from "./render.js"

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref" | "children" | "dangerouslySetInnerHTML"> & {
  /** Width and height. Default: 24. */
  size?: number | string
  /** Text for screen readers. Without it the icon is decorative (`aria-hidden`). */
  title?: string
}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

// React wants strokeWidth and xmlSpace, but data-* and aria-* as they are.
const propName = (attr: string) =>
  /^(data|aria)-/.test(attr) ? attr : attr.replace(/[-:](.)/g, (_, char: string) => char.toUpperCase())

/** Turns an icon (from `icon-is/lucide`, for example) into a React component. */
export function createIcon(icon: IconData, displayName = "Icon"): IconComponent {
  const base = Object.fromEntries(Object.entries(icon.attrs).map(([attr, value]) => [propName(attr), value]))
  const Icon = forwardRef<SVGSVGElement, IconProps>(({ size = DEFAULT_SIZE, title, ...props }, ref) => {
    const merged: Record<string, unknown> = { ...base, width: size, height: size, ...props, ref }
    let body = icon.body
    if (title != null) {
      merged.role = "img"
      delete merged["aria-hidden"]
      body = `<title>${escapeHtml(title)}</title>${body}`
    } else if (merged["aria-label"] == null && merged["aria-labelledby"] == null) {
      merged["aria-hidden"] = "true"
    }
    return createElement("svg", { ...merged, dangerouslySetInnerHTML: { __html: body } })
  })
  Icon.displayName = displayName
  return Icon
}
