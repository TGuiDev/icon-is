import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { GitHubIcon } from "@/components/github-icon"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"
import { href } from "@/lib/paths"

const REPO = "https://github.com/TGuiDev/icon-is"

export type Page = "home" | "icons" | "brands" | "docs"

const NAV: [Page, string, string][] = [
  ["icons", "Ícones", "icones.html"],
  ["brands", "Marcas", "marcas.html"],
  ["docs", "Docs", "docs/"],
]

export function SiteHeader({ page, version, onSearch }: { page: Page; version?: string; onSearch: () => void }) {
  return (
    <header className="bg-background/80 sticky top-0 z-40 w-full border-b backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <a href={href()} className="flex items-center gap-2 font-semibold">
          <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-md font-mono text-xs">is</span>
          <span className="hidden font-mono min-[420px]:inline">icon_is</span>
        </a>
        {version && <span className="text-muted-foreground hidden font-mono text-xs lg:inline">v{version}</span>}
        <nav className="text-muted-foreground flex items-center gap-3 text-sm sm:gap-5" aria-label="Principal">
          {NAV.map(([id, label, path]) => (
            <a
              key={id}
              href={href(path)}
              aria-current={page === id ? "page" : undefined}
              className={cn("hover:text-foreground transition-colors", page === id && "text-foreground font-medium")}
            >
              {id === "docs" ? <><span className="sm:hidden">Docs</span><span className="hidden sm:inline">Documentação</span></> : label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            onClick={onSearch}
            aria-label="Buscar ícones"
            className="text-muted-foreground relative h-8 w-8 justify-center rounded-md bg-muted/50 px-0 font-normal shadow-none lg:w-56 lg:justify-start lg:px-3"
          >
            <SearchIcon />
            <span className="hidden lg:inline">Buscar…</span>
            <kbd className="bg-background pointer-events-none absolute top-1.5 right-1.5 hidden h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium lg:flex">
              ⌘K
            </kbd>
          </Button>
          <Separator orientation="vertical" className="!h-5 max-sm:hidden" />
          <Button variant="ghost" size="icon-sm" asChild className="max-sm:hidden">
            <a href={REPO} aria-label="Repositório no GitHub">
              <GitHubIcon className="size-4" />
            </a>
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

const link = "hover:text-foreground underline underline-offset-4"

export function SiteFooter() {
  return (
    <footer className="text-muted-foreground mt-24 border-t">
      <div className="mx-auto grid max-w-7xl gap-2 px-4 py-8 text-sm sm:px-6">
        <p>
          Ícones de <a className={link} href="https://lucide.dev">Lucide</a> (<a className={link} href={href("icons/lucide/LICENSE")}>ISC</a>),{" "}
          <a className={link} href="https://heroicons.com">Heroicons</a> (<a className={link} href={href("icons/heroicons/LICENSE")}>MIT</a>) e{" "}
          <a className={link} href="https://tabler.io/icons">Tabler</a> (<a className={link} href={href("icons/tabler/LICENSE")}>MIT</a>). Logos de{" "}
          <a className={link} href="https://thesvg.org">theSVG</a>, com a licença de cada marca. A gem icon_is é MIT.
        </p>
        <p>As marcas pertencem aos seus donos. Usá-las para indicar um produto ou serviço não significa que o dono apoia o seu projeto.</p>
      </div>
    </footer>
  )
}
