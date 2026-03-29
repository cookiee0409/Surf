import { useI18n } from "@/lib/i18n"
import { Globe } from "lucide-react"

export function LanguageToggle() {
  const { lang, setLang } = useI18n()

  return (
    <button
      onClick={() => setLang(lang === "en" ? "ko" : "en")}
      className="flex items-center gap-1 h-8 px-2.5 rounded-full bg-bg-subtle text-fg-subtle text-xs font-medium hover:bg-bg-subtle-hover hover:text-fg-base transition-colors"
      aria-label="Toggle language"
    >
      <Globe className="size-3.5" />
      <span>{lang === "en" ? "KO" : "EN"}</span>
    </button>
  )
}
