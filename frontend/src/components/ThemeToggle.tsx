import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

export function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("surf-studio-theme")
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    const isDark = stored === "dark" || (!stored && prefersDark)
    setDark(isDark)
    document.documentElement.classList.toggle("dark", isDark)
  }, [])

  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    localStorage.setItem("surf-studio-theme", next ? "dark" : "light")
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center justify-center size-8 rounded-full bg-bg-subtle hover:bg-bg-subtle-hover transition-colors"
      aria-label="Toggle theme"
    >
      {dark ? <Sun className="size-4 text-fg-subtle" /> : <Moon className="size-4 text-fg-subtle" />}
    </button>
  )
}
