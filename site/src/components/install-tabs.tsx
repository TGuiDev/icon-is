import { CodeBlock } from "@/components/code-block"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Lang } from "@/lib/highlight"
import { cdnUrl } from "@/lib/snippets"
import { cn } from "@/lib/utils"

/** How to install, for each platform. */
export function InstallTabs({ version = "0.1.0", className }: { version?: string; className?: string }) {
  const options: [string, string, Lang][] = [
    ["Ruby", "bundle add icon_is", "shell"],
    ["JS/TS e React", "npm install icon-is", "shell"],
    ["CDN", `<script type="module" src="${cdnUrl(version)}"></script>`, "html"],
  ]
  return (
    <Tabs defaultValue="Ruby" className={cn("w-full min-w-0", className)}>
      <TabsList aria-label="Plataforma">
        {options.map(([name]) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}
      </TabsList>
      {options.map(([name, code, lang]) => (
        <TabsContent key={name} value={name} className="min-w-0">
          <CodeBlock code={code} lang={lang} />
        </TabsContent>
      ))}
    </Tabs>
  )
}
