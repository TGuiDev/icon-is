import { DownloadIcon, ExternalLinkIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/code-block"
import { isColored } from "@/components/icon-glyph"
import { useBackdrop } from "@/lib/contrast"
import { brandMeta, helperFor, iconPath, type Icon, type IconData } from "@/lib/data"
import { assetUrl, href } from "@/lib/paths"
import { cdnFor, jsFor, reactFor } from "@/lib/snippets"

function sized(svg: string, size: number) {
  return svg.replace(/^<svg\b/, `<svg width="${size}" height="${size}"`)
}

export function IconSheet({ icon, data, onOpenChange }: { icon: Icon | null; data: IconData; onOpenChange: (open: boolean) => void }) {
  const [svg, setSvg] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [size, setSize] = useState(48)

  useEffect(() => {
    if (!icon) return
    let active = true
    setSvg(null)
    setFailed(false)
    fetch(assetUrl(iconPath(icon)))
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        if (active && text.trim().startsWith("<svg")) setSvg(text.trim())
      })
      .catch(() => active && setFailed(true))
    return () => {
      active = false
    }
  }, [icon])

  const colored = !!icon && isColored(icon, data.sets.get(icon.set)?.kind)
  const backdrop = useBackdrop(colored ? assetUrl(iconPath(icon)) : null, icon?.variant ?? "")
  const set = icon ? data.sets.get(icon.set) : undefined
  const brand = icon ? brandMeta(icon, data) : undefined

  return (
    <Sheet open={!!icon} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 overflow-y-auto">
        {icon && set && (
          <>
            <SheetHeader className="p-6 pb-4">
              <SheetTitle className={brand ? "text-lg" : "font-mono text-lg"}>{brand ? brand[0] : icon.name}</SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary">{set.label}</Badge>
                <Badge variant="outline" className="font-mono">:{icon.variant}</Badge>
                {brand ? (
                  <span className="text-xs">licença {brand[2]}</span>
                ) : (
                  <a href={href(`icons/${icon.set}/LICENSE`)} className="hover:text-foreground text-xs underline underline-offset-4">
                    licença {set.license}
                  </a>
                )}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 px-6 pb-6">
              <div
                {...backdrop}
                className="logo-stage text-foreground grid h-44 place-items-center rounded-lg border bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]"
                aria-label={`Prévia de ${icon.name}`}
                role="img"
              >
                {svg ? (
                  <span dangerouslySetInnerHTML={{ __html: sized(svg, size) }} />
                ) : (
                  <span className="text-muted-foreground text-sm">{failed ? "Não foi possível carregar a prévia." : "Carregando…"}</span>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Tamanho</span>
                  <span className="text-muted-foreground font-mono text-xs">{size}px</span>
                </div>
                <Slider min={16} max={96} step={4} value={[size]} onValueChange={([v]) => setSize(v)} />
              </div>

              {brand && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">Nome no código</dt>
                  <dd className="font-mono">{icon.name}</dd>
                  {brand[1] && (
                    <>
                      <dt className="text-muted-foreground">Cor da marca</dt>
                      <dd className="flex items-center gap-2 font-mono">
                        <span className="size-3.5 rounded-sm border" style={{ background: `#${brand[1]}` }} />#{brand[1].toUpperCase()}
                      </dd>
                    </>
                  )}
                  {/^https?:\/\//.test(brand[3]) && (
                    <>
                      <dt className="text-muted-foreground">Site</dt>
                      <dd className="truncate">
                        <a href={brand[3]} className="inline-flex items-center gap-1 underline underline-offset-4" rel="noopener noreferrer">
                          {brand[3].replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                          <ExternalLinkIcon className="size-3" />
                        </a>
                      </dd>
                    </>
                  )}
                </dl>
              )}

              <Separator />

              <Tabs defaultValue="erb">
                <TabsList>
                  <TabsTrigger value="erb">Rails</TabsTrigger>
                  <TabsTrigger value="js">JS/TS</TabsTrigger>
                  <TabsTrigger value="react">React</TabsTrigger>
                  <TabsTrigger value="cdn">CDN</TabsTrigger>
                  <TabsTrigger value="svg">SVG</TabsTrigger>
                </TabsList>
                <TabsContent value="erb" className="mt-2">
                  <CodeBlock lang="erb" code={helperFor(icon, data.sets)} className="[&_pre]:whitespace-pre-wrap" />
                </TabsContent>
                <TabsContent value="js" className="mt-2">
                  <CodeBlock lang="tsx" code={jsFor(icon, data.sets)} className="[&_pre]:whitespace-pre-wrap" />
                </TabsContent>
                <TabsContent value="react" className="mt-2">
                  <CodeBlock lang="tsx" code={reactFor(icon, data.sets)} className="[&_pre]:whitespace-pre-wrap" />
                </TabsContent>
                <TabsContent value="cdn" className="mt-2">
                  <CodeBlock lang="html" code={cdnFor(icon, data.sets, data.version)} className="[&_pre]:whitespace-pre-wrap" />
                </TabsContent>
                <TabsContent value="svg" className="mt-2">
                  <CodeBlock lang="html" code={svg ? sized(svg, size) : "Carregando…"} className="[&_pre]:max-h-56 [&_pre]:whitespace-pre-wrap [&_pre]:break-all" />
                </TabsContent>
              </Tabs>

              <Button variant="outline" className="w-full" asChild>
                <a href={href(iconPath(icon))} download={`${icon.name}.svg`}>
                  <DownloadIcon /> Baixar SVG
                </a>
              </Button>

              {brand && (
                <p className="text-muted-foreground text-xs">
                  O logo é marca registrada de {brand[0]}. Use para indicar o produto, sem alterar o desenho e sem sugerir que a marca apoia o seu projeto.
                </p>
              )}

              {icon.tags.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {icon.tags.map((t) => (
                      <Badge key={t} variant="outline" className="font-normal">{t}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
