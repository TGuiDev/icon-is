import hljs from "highlight.js/lib/core"
import ruby from "highlight.js/lib/languages/ruby"
import typescript from "highlight.js/lib/languages/typescript"
import xml from "highlight.js/lib/languages/xml"
import yaml from "highlight.js/lib/languages/yaml"
import type { LanguageFn } from "highlight.js"

export type Lang = "erb" | "ruby" | "html" | "tsx" | "shell" | "yaml" | "text"

// Ruby, plus the gem's own calls written without parentheses: icon "heart".
const rubyWithIcon: LanguageFn = (h) => {
  const lang = ruby(h)
  lang.contains.unshift({ scope: "title.function", match: /\b(?:icon|svg|gem|link_to|button_to)\b(?=[ (]["':@a-z(])/ })
  return lang
}

const erb: LanguageFn = (h) => ({
  name: "ERB",
  subLanguage: "xml",
  contains: [
    h.COMMENT("<%#", "%>"),
    {
      begin: /<%[%=-]?/, end: /[%-]?%>/, beginScope: "template-tag", endScope: "template-tag",
      contains: [{ begin: /(?=[^%\s-])|\s/, end: /(?=\s*[%-]?%>)/, subLanguage: "ruby" }],
    },
  ],
})

// Commands: the program, then what it acts on.
const shell: LanguageFn = (h) => ({
  name: "Shell",
  contains: [
    h.HASH_COMMENT_MODE,
    { scope: "title.function", match: /^\s*[a-z]+/ },
    { scope: "string", match: /[\w:@/.-]+(?=\s*(?:#.*)?$)/ },
  ],
})

hljs.registerLanguage("ruby", rubyWithIcon)
hljs.registerLanguage("xml", xml)
hljs.registerLanguage("html", xml)
hljs.registerLanguage("typescript", typescript)
hljs.registerLanguage("yaml", yaml)
hljs.registerLanguage("erb", erb)
hljs.registerLanguage("shell", shell)

const MAX = 20_000

/** Highlighted, escaped HTML; null when the code should be shown as it is. */
export function highlight(code: string, lang: Lang): string | null {
  if (lang === "text" || code.length > MAX) return null
  // Loose JSX, with no code around it, reads as markup; TypeScript would take "<Heart" for a type.
  const language = lang !== "tsx" ? lang : code.startsWith("<") ? "html" : "typescript"
  return hljs.highlight(code, { language, ignoreIllegals: true }).value
}
