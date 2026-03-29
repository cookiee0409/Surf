import { useState, useEffect, useCallback, useRef } from "react"
import { Search, ExternalLink, Globe, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useSearchProject, useProjectDetail } from "@/lib/api"
import { formatPrice, formatCompact, formatPct, formatSupply } from "@/lib/format"
import { useI18n } from "@/lib/i18n"
import type { ProjectSearchItem } from "@/lib/api"

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

function SearchSuggestions({
  results,
  isLoading,
  onSelect,
}: {
  results: ProjectSearchItem[]
  isLoading: boolean
  onSelect: (item: ProjectSearchItem) => void
}) {
  if (isLoading) {
    return (
      <div className="absolute top-full left-0 right-0 mt-1 bg-bg-base-opaque border border-border-strong rounded-lg overflow-hidden z-[100] shadow-lg">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 p-3">
            <Skeleton className="size-8 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-24 mb-1" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (results.length === 0) return null

  return (
    <div className="absolute top-full left-0 right-0 mt-1 bg-bg-base-opaque border border-border-strong rounded-lg overflow-hidden z-[100] shadow-lg max-h-[320px] overflow-y-auto">
      {results.map((item) => (
        <div
          key={item.id}
          role="button"
          tabIndex={0}
          onMouseDown={(e) => {
            e.preventDefault()
            onSelect(item)
          }}
          className="flex items-center gap-3 p-3 w-full text-left hover:bg-bg-subtle-hover transition-colors cursor-pointer"
        >
          {item.logo_url ? (
            <img src={item.logo_url} alt={item.name} className="size-8 rounded-full" />
          ) : (
            <div className="size-8 rounded-full bg-bg-subtle flex items-center justify-center text-xs font-semibold text-fg-subtle">
              {(item.name ?? "?").charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-fg-base truncate">{item.name}</div>
            <div className="text-xs text-fg-subtle">{item.symbol ?? ""}</div>
          </div>
          {(item.chains ?? []).length > 0 && (
            <div className="flex gap-1">
              {(item.chains ?? []).slice(0, 3).map((c) => (
                <span key={c} className="bg-tag-cyan-10 text-tag-cyan-100 rounded-md h-5 px-1.5 text-xs inline-flex items-center">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 rounded-full" />
        <div>
          <Skeleton className="h-7 w-48 mb-2" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded border border-border-strong p-4">
            <Skeleton className="h-3 w-16 mb-2" />
            <Skeleton className="h-6 w-24" />
          </div>
        ))}
      </div>
    </div>
  )
}

function CoinDetail({ projectName, projectId }: { projectName: string; projectId?: string }) {
  const { t } = useI18n()
  const { data, isLoading, error } = useProjectDetail(
    {
      ...(projectId ? { id: projectId } : { q: projectName }),
      fields: "overview,token_info,social",
    },
    { enabled: !!projectName || !!projectId }
  )

  if (isLoading) return <DetailSkeleton />
  if (error || !data?.data) {
    return (
      <div className="text-center py-12">
        <p className="text-fg-subtle text-sm">{t("common.load_error")}</p>
      </div>
    )
  }

  const detail = data.data
  const overview = detail.overview
  const tokenInfo = detail.token_info
  const social = detail.social

  const pct24 = formatPct(tokenInfo?.price_change_24h)
  const pct7d = formatPct(tokenInfo?.price_change_7d)
  const pct30d = formatPct(tokenInfo?.price_change_30d)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        {(overview?.logo_url || tokenInfo?.image) ? (
          <img
            src={overview?.logo_url || tokenInfo?.image || ""}
            alt={overview?.name ?? tokenInfo?.name ?? ""}
            className="size-14 rounded-full"
          />
        ) : (
          <div className="size-14 rounded-full bg-bg-subtle flex items-center justify-center text-xl font-bold text-fg-subtle">
            {(overview?.name ?? tokenInfo?.name ?? "?").charAt(0)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold text-fg-base">{overview?.name ?? tokenInfo?.name ?? "-"}</h2>
            <span className="text-sm font-semibold text-fg-subtle uppercase">
              {overview?.token_symbol ?? tokenInfo?.symbol ?? ""}
            </span>
          </div>
          {overview?.description && (
            <p className="text-sm text-fg-subtle mt-1 line-clamp-2">{overview.description}</p>
          )}
          {(overview?.tags ?? []).length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(overview?.tags ?? []).slice(0, 6).map((tag) => (
                <span key={tag} className="bg-tag-purple-10 text-tag-purple-100 rounded-md h-5 px-1.5 text-xs inline-flex items-center">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Price Hero */}
      {tokenInfo?.price_usd != null && (
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-3xl font-bold text-fg-base tabular-nums">
            {formatPrice(tokenInfo.price_usd)}
          </span>
          <span className={`text-sm font-semibold ${pct24.positive ? "text-visualizer-emerald-mint" : "text-visualizer-crimson-spark"}`}>
            {pct24.text} (24h)
          </span>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label={t("detail.market_cap")} value={tokenInfo?.market_cap_usd != null ? "$" + formatCompact(tokenInfo.market_cap_usd) : "-"} />
        <StatCard label={t("detail.fdv")} value={tokenInfo?.fdv != null ? "$" + formatCompact(tokenInfo.fdv) : "-"} />
        <StatCard
          label={t("detail.circulating_supply")}
          value={tokenInfo?.circulating_supply != null ? formatSupply(tokenInfo.circulating_supply) : "-"}
          sub={tokenInfo?.symbol}
        />
        <StatCard label={t("detail.volume_24h")} value={tokenInfo?.volume_24h != null ? "$" + formatCompact(tokenInfo.volume_24h) : "-"} />
      </div>

      {/* Price Range */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <RangeCard label={t("detail.range_24h")} low={tokenInfo?.low_24h} high={tokenInfo?.high_24h} current={tokenInfo?.price_usd} />
        <StatCard
          label={t("detail.change_7d")}
          value={pct7d.text}
          valueClass={pct7d.positive ? "text-visualizer-emerald-mint" : "text-visualizer-crimson-spark"}
        />
        <StatCard
          label={t("detail.change_30d")}
          value={pct30d.text}
          valueClass={pct30d.positive ? "text-visualizer-emerald-mint" : "text-visualizer-crimson-spark"}
        />
      </div>

      {/* ATH / ATL */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label={t("detail.ath")} value={tokenInfo?.all_time_high != null ? formatPrice(tokenInfo.all_time_high) : "-"} />
        <StatCard label={t("detail.atl")} value={tokenInfo?.all_time_low != null ? formatPrice(tokenInfo.all_time_low) : "-"} />
        <StatCard label={t("detail.total_supply")} value={tokenInfo?.total_supply != null ? formatSupply(tokenInfo.total_supply) : "-"} sub={tokenInfo?.symbol} />
        <StatCard label={t("detail.chains")} value={(overview?.chains ?? []).join(", ") || "-"} />
      </div>

      {/* Social & Links */}
      <div className="rounded border border-border-strong p-4 space-y-3">
        <h3 className="text-xs font-semibold text-fg-subtle uppercase tracking-wider">{t("detail.links")}</h3>
        <div className="flex flex-wrap gap-2">
          {overview?.website && (
            <LinkBadge href={overview.website} icon={<Globe className="size-3.5" />} label={t("detail.website")} />
          )}
          {social?.twitter?.url && (
            <LinkBadge href={social.twitter.url} icon={<XIcon />} label={social.twitter.handle ? `@${social.twitter.handle}` : "Twitter"} />
          )}
          {social?.discord?.url && (
            <LinkBadge href={social.discord.url} icon={<span className="text-xs">Discord</span>} label="Discord" />
          )}
          {social?.telegram?.url && (
            <LinkBadge href={social.telegram.url} icon={<span className="text-xs">TG</span>} label="Telegram" />
          )}
          {social?.github?.url && (
            <LinkBadge href={social.github.url} icon={<span className="text-xs">GH</span>} label="GitHub" />
          )}
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
          {social?.twitter?.followers_count != null && (
            <div className="text-xs text-fg-subtle">
              {t("detail.x_followers")}: <span className="font-semibold text-fg-base">{formatSupply(social.twitter.followers_count)}</span>
            </div>
          )}
          {social?.discord?.followers_count != null && (
            <div className="text-xs text-fg-subtle">
              {t("detail.discord_members")}: <span className="font-semibold text-fg-base">{formatSupply(social.discord.followers_count)}</span>
            </div>
          )}
          {social?.telegram?.followers_count != null && (
            <div className="text-xs text-fg-subtle">
              {t("detail.telegram")}: <span className="font-semibold text-fg-base">{formatSupply(social.telegram.followers_count)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, valueClass }: { label: string; value: string; sub?: string; valueClass?: string }) {
  return (
    <div className="rounded border border-border-strong p-4">
      <div className="text-xs text-fg-subtle mb-1">{label}</div>
      <div className={`text-lg font-bold tabular-nums ${valueClass ?? "text-fg-base"}`}>
        {value}
        {sub && <span className="text-xs font-normal text-fg-subtle ml-1">{sub}</span>}
      </div>
    </div>
  )
}

function RangeCard({ label, low, high, current }: { label: string; low?: number; high?: number; current?: number }) {
  let pct = 50
  if (low != null && high != null && current != null && high !== low) {
    pct = Math.max(0, Math.min(100, ((current - low) / (high - low)) * 100))
  }
  return (
    <div className="rounded border border-border-strong p-4">
      <div className="text-xs text-fg-subtle mb-2">{label}</div>
      <div className="flex justify-between text-xs tabular-nums mb-1.5">
        <span className="text-fg-subtle">{low != null ? formatPrice(low) : "-"}</span>
        <span className="text-fg-subtle">{high != null ? formatPrice(high) : "-"}</span>
      </div>
      <div className="h-1.5 bg-bg-subtle rounded-full overflow-hidden">
        <div className="h-full bg-brand-100 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function LinkBadge({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-bg-subtle text-fg-base text-xs font-medium hover:bg-bg-subtle-hover transition-colors"
    >
      {icon}
      <span className="truncate max-w-[120px]">{label}</span>
      <ExternalLink className="size-3 text-fg-muted" />
    </a>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 fill-current">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function EmptyState() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="size-16 rounded-full bg-bg-subtle flex items-center justify-center mb-4">
        <Search className="size-7 text-fg-muted" />
      </div>
      <p className="text-sm font-medium text-fg-base">{t("home.title")}</p>
      <p className="text-xs text-fg-muted mt-1 max-w-xs">{t("home.desc")}</p>
    </div>
  )
}

export function HomePage() {
  const { t } = useI18n()
  const [inputValue, setInputValue] = useState("")
  const debouncedInput = useDebounce(inputValue, 300)
  const [selectedProject, setSelectedProject] = useState<{ name: string; id?: string } | null>(null)
  const [showSuggestions, setShowSuggestions] = useState(false)

  const { data: searchData, isLoading: searchLoading } = useSearchProject(
    { q: debouncedInput, limit: 8 },
    { enabled: debouncedInput.length >= 1 && showSuggestions }
  )

  const handleSelect = useCallback((item: ProjectSearchItem) => {
    setSelectedProject({ name: item.name, id: item.id })
    setInputValue(item.name)
    setShowSuggestions(false)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
    setShowSuggestions(true)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      const results = searchData?.data ?? []
      if (results.length > 0) {
        handleSelect(results[0])
      } else if (inputValue.trim()) {
        setSelectedProject({ name: inputValue.trim() })
        setShowSuggestions(false)
      }
    }
    if (e.key === "Escape") {
      setShowSuggestions(false)
    }
  }

  return (
    <div className="tab-enter space-y-6">
      <div className="space-y-2">
        <h1 className="text-xl font-bold text-fg-base">{t("home.title")}</h1>
        <p className="text-sm text-fg-subtle">{t("home.desc")}</p>
      </div>

      <div className="relative max-w-lg z-50">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-fg-muted pointer-events-none" />
        <Input
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => inputValue.length >= 1 && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 250)}
          placeholder={t("home.search_placeholder")}
          className="pl-9 pr-8"
        />
        {inputValue && (
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { setInputValue(""); setSelectedProject(null); setShowSuggestions(false) }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-base"
          >
            <X className="size-4" />
          </button>
        )}
        {showSuggestions && debouncedInput.length >= 1 && (
          <SearchSuggestions
            results={searchData?.data ?? []}
            isLoading={searchLoading}
            onSelect={handleSelect}
          />
        )}
      </div>

      {/* Spacer + Detail */}
      <div className="pt-4">
        {selectedProject ? (
          <CoinDetail projectName={selectedProject.name} projectId={selectedProject.id} />
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  )
}
