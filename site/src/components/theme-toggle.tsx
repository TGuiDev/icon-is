import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTheme } from "@/lib/theme"

export function ThemeToggle() {
  const { resolved, setTheme } = useTheme()
  const next = resolved === "dark" ? "light" : "dark"
  return (
    <Button variant="ghost" size="icon-sm" onClick={() => setTheme(next)} aria-label={next === "dark" ? "Usar tema escuro" : "Usar tema claro"}>
      {resolved === "dark" ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}
