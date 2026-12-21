import { CheckIcon, CopyIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { copyText } from "@/lib/clipboard"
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

export function CodeBlock({ code, className }: { code: string; className?: string }) {
  return (
    <div className={cn("group relative", className)}>
      <pre className="overflow-x-auto rounded-lg border bg-zinc-950 px-4 py-3.5 pr-12 font-mono text-[13px] leading-relaxed text-zinc-50 dark:bg-zinc-900">
        <code>{code}</code>
      </pre>
      <CopyButton value={code} className="absolute top-2 right-2" />
    </div>
  )
}
