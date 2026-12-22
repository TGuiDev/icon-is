import { CheckIcon, CopyIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { copyText } from "@/lib/clipboard"
import { highlight, type Lang } from "@/lib/highlight"
import { cn } from "@/lib/utils"

export function CopyButton({ value, message = "Copiado", className }: { value: string; message?: string; className?: string }) {
  const [done, setDone] = useState(false)
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={cn("text-zinc-400 hover:bg-zinc-700/60 hover:text-zinc-50", className)}
      aria-label="Copiar"
      onClick={async () => {
        await copyText(value, message)
        setDone(true)
        setTimeout(() => setDone(false), 1500)
      }}
    >
      {done ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}

export function CodeBlock({ code, lang, title, className }: { code: string; lang: Lang; title?: string; className?: string }) {
  const html = useMemo(() => highlight(code, lang), [code, lang])
  return (
    <div className={cn("relative overflow-hidden rounded-lg border bg-zinc-950 dark:bg-zinc-900", className)}>
      {title && <p className="truncate border-b border-white/10 py-2.5 pr-12 pl-4 font-mono text-xs text-zinc-400">{title}</p>}
      <pre className="code overflow-x-auto px-4 py-3.5 pr-12 font-mono text-[13px] leading-relaxed">
        {html === null ? <code>{code}</code> : <code dangerouslySetInnerHTML={{ __html: html }} />}
      </pre>
      <CopyButton value={code} className={cn("absolute right-2 bg-zinc-950 dark:bg-zinc-900", title ? "top-1" : "top-2")} />
    </div>
  )
}
