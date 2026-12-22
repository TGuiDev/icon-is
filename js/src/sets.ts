/** The bundled sets. Kept equal to IconIs::BUILTIN_SETS by test/parity.test.mjs. */
export const SETS: Record<string, { variants: string[]; default: string }> = {
  lucide: { variants: ["outline"], default: "outline" },
  heroicons: { variants: ["outline", "solid", "mini", "micro"], default: "outline" },
  tabler: { variants: ["outline", "filled"], default: "outline" },
  thesvg: { variants: ["color", "mono", "light", "dark"], default: "color" },
}
