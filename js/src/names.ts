// Words that cannot name a variable in an ES module.
const RESERVED = new Set(
  ("arguments await break case catch class const continue debugger default delete do else enum eval export extends false finally for " +
    "function if implements import in instanceof interface let new null package private protected public return static super switch this " +
    "throw true try typeof var void while with yield").split(" "),
)

/** "arrow-right" → "arrowRight", "2fa" → "_2fa", "delete" → "delete_". */
export function exportName(icon: string): string {
  const name = icon
    .replace(/(\d)-(?=\d)/g, "$1_")
    .replace(/-(.)/g, (_, char: string) => char.toUpperCase())
    .replace(/^(?=\d)/, "_")
  return RESERVED.has(name) ? `${name}_` : name
}

/** "arrow-right" → "ArrowRight", "2fa" → "_2fa", "delete" → "Delete". */
export function componentName(icon: string): string {
  const name = exportName(icon).replace(/_$/, "")
  return name[0].toUpperCase() + name.slice(1)
}
