import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { GitHubIcon } from "@/components/github-icon"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"
import { href } from "@/lib/paths"

const REPO = "https://github.com/TGuiDev/icon-is"

export function SiteHeader({ page, version, onSearch }: { page: "icons" | "docs"; version?: string; onSearch: () => void }) {
  return (
    <header className="bg-background/80 sticky top-0 z-40 w-full border-b backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <a href={href()} className="flex items-center gap-2 font-semibold">
          <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-md font-mono text-xs">is</span>
          <span className="font-mono">icon_is</span>
        </a>
        {version && <span className="text-muted-foreground hidden font-mono text-xs sm:inline">v{version}</span>}
        <nav className="text-muted-foreground hidden items-center gap-5 text-sm md:flex">
          <a href={href()} className={cn("hover:text-foreground transition-colors", page === "icons" && "text-foreground font-medium")}>Ícones</a>
          <a href={href("docs/")} className={cn("hover:text-foreground transition-colors", page === "docs" && "text-foreground font-medium")}>Documentação</a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            onClick={onSearch}
            aria-label="Buscar ícones"
            className="text-muted-foreground relative h-8 w-8 justify-center rounded-md bg-muted/50 px-0 font-normal shadow-none sm:w-56 sm:justify-start sm:px-3"
          >
            <SearchIcon />
            <span className="hidden sm:inline">Buscar ícones…</span>
            <kbd className="bg-background pointer-events-none absolute top-1.5 right-1.5 hidden h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium sm:flex">
              ⌘K
            </kbd>
          </Button>
          <Separator orientation="vertical" className="!h-5" />
          {page === "icons" && <a href={href("docs/")} className="text-muted-foreground hover:text-foreground text-sm md:hidden">Docs</a>}
          <Button variant="ghost" size="icon-sm" asChild>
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

export function SiteFooter() {
  return (
    <footer className="text-muted-foreground mt-16 border-t">
      <div className="mx-auto max-w-7xl px-4 py-6 text-sm sm:px-6">
        Ícones de <a className="underline underline-offset-4" href="https://lucide.dev">Lucide</a> (
        <a className="underline underline-offset-4" href={href("icons/lucide/LICENSE")}>licença ISC</a>),{" "}
        <a className="underline underline-offset-4" href="https://heroicons.com">Heroicons</a> (
        <a className="underline underline-offset-4" href={href("icons/heroicons/LICENSE")}>licença MIT</a>) e{" "}
        <a className="underline underline-offset-4" href="https://tabler.io/icons">Tabler</a> (
        <a className="underline underline-offset-4" href={href("icons/tabler/LICENSE")}>licença MIT</a>). A gem icon_is é MIT.
      </div>
    </footer>
  )
}
