import { useCallback, useEffect, useState } from "react"

export type Theme = "light" | "dark" | "system"
const KEY = "icon_is-theme"

function systemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && systemDark())
  document.documentElement.classList.toggle("dark", dark)
  return dark ? "dark" : "light"
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem(KEY) as Theme) || "system")
  const [resolved, setResolved] = useState<"light" | "dark">(() => apply(theme))

  useEffect(() => {
    setResolved(apply(theme))
    if (theme !== "system") return
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => setResolved(apply("system"))
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [theme])

  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem(KEY, t)
    setThemeState(t)
  }, [])

  return { theme, resolved, setTheme }
}
