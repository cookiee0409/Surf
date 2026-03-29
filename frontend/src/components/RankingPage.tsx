import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, ChevronDown, ExternalLink, Globe, Info } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { useMarketRanking, useProjectDetail } from "@/lib/api"
import { formatPrice, formatCompact, formatPct, formatSupply } from "@/lib/format"
import { useI18n } from "@/lib/i18n"
import { PriceChart } from "@/components/PriceChart"
import type { MarketTopCoinItem } from "@/lib/api"

const PAGE_SIZE = 15

function useIsDark() {
  const [isDark, setIsDark] = useState(false)
  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains("dark"))
    check()
    const obs = new MutationObserver(check)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => obs.disconnect()
  }, [])
  return isDark
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 fill-current">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function ExpandedDetail({ coin }: { coin: MarketTopCoinItem }) {
  const { t } = useI18n()
  const isDark = useIsDark()

  const { data: projectData, isLoading } = useProjectDetail(
    { q: coin.name, fields: "overview,token_info,social" },
    { enabled: true }
  )

  const overview = projectData?.data?.overview
  const tokenInfo = projectData?.data?.token_info
  const social = projectData?.data?.social

  const circulating = coin.circulating_supply ?? tokenInfo?.circulating_supply
  const total = coin.total_supply ?? tokenInfo?.total_supply
  const maxSup = coin.max_supply

  // Calculate supply ratios
  let circulatingOfTotal: number | null = null
  let circulatingOfMax: number | null = null
  if (circulating != null && total != null && total > 0) {
    circulatingOfTotal = (circulating / total) * 100
  }
  if (circulating != null && maxSup != null && maxSup > 0) {
    circulatingOfMax = (circulating / maxSup) * 100
  }

  return (
    <div className="px-4 pb-4 pt-2 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Price Chart */}
        <div className="rounded border border-border-strong p-4">
          <h4 className="text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-3">
            {t("expand.price_chart")}
          </h4>
          <PriceChart symbol={coin.symbol} isDark={isDark} />
        </div>

        {/* Right column: KPIs + Links */}
        <div className="space-y-4">
          {/* Quick KPIs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded border border-border-strong p-3">
              <div className="text-xs text-fg-subtle mb-0.5">{t("detail.volume_24h")}</div>
              <div className="text-sm font-bold text-fg-base tabular-nums">${formatCompact(coin.volume_24h_usd)}</div>
            </div>
            <div className="rounded border border-border-strong p-3">
              <div className="text-xs text-fg-subtle mb-0.5">{t("detail.market_cap")}</div>
              <div className="text-sm font-bold text-fg-base tabular-nums">${formatCompact(coin.market_cap_usd)}</div>
            </div>
            <div className="rounded border border-border-strong p-3">
              <div className="text-xs text-fg-subtle mb-0.5">{t("detail.fdv")}</div>
              <div className="text-sm font-bold text-fg-base tabular-nums">
                {coin.fdv != null ? "$" + formatCompact(coin.fdv) : "-"}
              </div>
            </div>
            <div className="rounded border border-border-strong p-3">
              <div className="text-xs text-fg-subtle mb-0.5">{t("detail.ath")}</div>
              <div className="text-sm font-bold text-fg-base tabular-nums">
                {coin.ath != null ? formatPrice(coin.ath) : "-"}
              </div>
            </div>
          </div>

          {/* Official Links */}
          <div className="rounded border border-border-strong p-4">
            <h4 className="text-xs font-semibold text-fg-subtle uppercase tracking-wider mb-2">
              {t("expand.official_links")}
            </h4>
            {isLoading ? (
              <div className="flex gap-2">
                <Skeleton className="h-7 w-20" />
                <Skeleton className="h-7 w-20" />
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {overview?.website && (
                  <a href={overview.website} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-bg-subtle text-fg-base text-xs font-medium hover:bg-bg-subtle-hover transition-colors">
                    <Globe className="size-3.5" />
                    <span>{t("detail.website")}</span>
                    <ExternalLink className="size-3 text-fg-muted" />
                  </a>
                )}
                {social?.twitter?.url && (
                  <a href={social.twitter.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-bg-subtle text-fg-base text-xs font-medium hover:bg-bg-subtle-hover transition-colors">
                    <XIcon />
                    <span>{social.twitter.handle ? `@${social.twitter.handle}` : "Twitter"}</span>
                    <ExternalLink className="size-3 text-fg-muted" />
                  </a>
                )}
                {social?.discord?.url && (
                  <a href={social.discord.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-bg-subtle text-fg-base text-xs font-medium hover:bg-bg-subtle-hover transition-colors">
                    <span className="text-xs">Discord</span>
                    <ExternalLink className="size-3 text-fg-muted" />
                  </a>
                )}
                {social?.telegram?.url && (
                  <a href={social.telegram.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-bg-subtle text-fg-base text-xs font-medium hover:bg-bg-subtle-hover transition-colors">
                    <span className="text-xs">Telegram</span>
                    <ExternalLink className="size-3 text-fg-muted" />
                  </a>
                )}
                {social?.github?.url && (
                  <a href={social.github.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-bg-subtle text-fg-base text-xs font-medium hover:bg-bg-subtle-hover transition-colors">
                    <span className="text-xs">GitHub</span>
                    <ExternalLink className="size-3 text-fg-muted" />
                  </a>
                )}
                {!overview?.website && !social?.twitter?.url && !social?.discord?.url && !isLoading && (
                  <span className="text-xs text-fg-muted">{t("common.no_data")}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Supply Details */}
      <div className="rounded border border-border-strong p-4 space-y-4">
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-semibold text-fg-subtle uppercase tracking-wider">
            {t("expand.supply_detail")}
          </h4>
          <Info className="size-3.5 text-fg-muted" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Supply */}
          <div className="space-y-1">
            <div className="text-xs font-semibold text-fg-base">{t("expand.total_supply")}</div>
            <div className="text-lg font-bold text-fg-base tabular-nums">
              {total != null ? formatSupply(total) : "-"}
              {coin.symbol && <span className="text-xs font-normal text-fg-subtle ml-1">{coin.symbol}</span>}
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">{t("expand.total_supply_desc")}</p>
          </div>

          {/* Circulating Supply */}
          <div className="space-y-1">
            <div className="text-xs font-semibold text-fg-base">{t("expand.circulating_supply")}</div>
            <div className="text-lg font-bold text-fg-base tabular-nums">
              {circulating != null ? formatSupply(circulating) : "-"}
              {coin.symbol && <span className="text-xs font-normal text-fg-subtle ml-1">{coin.symbol}</span>}
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">{t("expand.circulating_supply_desc")}</p>
            {circulatingOfTotal != null && (
              <div className="pt-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-fg-subtle">{t("expand.of_total")}</span>
                  <span className="font-medium text-fg-base tabular-nums">{circulatingOfTotal.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-bg-subtle rounded-full overflow-hidden">
                  <div className="h-full bg-visualizer-emerald-mint rounded-full" style={{ width: `${Math.min(100, circulatingOfTotal)}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Max Supply */}
          <div className="space-y-1">
            <div className="text-xs font-semibold text-fg-base">{t("expand.max_supply")}</div>
            <div className="text-lg font-bold text-fg-base tabular-nums">
              {maxSup != null ? formatSupply(maxSup) : t("expand.no_max_supply")}
              {maxSup != null && coin.symbol && <span className="text-xs font-normal text-fg-subtle ml-1">{coin.symbol}</span>}
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">{t("expand.max_supply_desc")}</p>
            {circulatingOfMax != null && (
              <div className="pt-1">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-fg-subtle">{t("expand.of_max")}</span>
                  <span className="font-medium text-fg-base tabular-nums">{circulatingOfMax.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-bg-subtle rounded-full overflow-hidden">
                  <div className="h-full bg-visualizer-indigo-breeze rounded-full" style={{ width: `${Math.min(100, circulatingOfMax)}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Supply change explanation */}
        <div className="rounded bg-bg-subtle p-3">
          <div className="text-xs font-semibold text-fg-base mb-1">{t("expand.supply_change_reasons")}</div>
          <p className="text-xs text-fg-muted leading-relaxed">{t("expand.supply_change_desc")}</p>
        </div>
      </div>
    </div>
  )
}

export function RankingPage() {
  const { t } = useI18n()
  const [page, setPage] = useState(1)
  const [expandedSymbol, setExpandedSymbol] = useState<string | null>(null)
  const offset = (page - 1) * PAGE_SIZE

  const { data, isLoading, error } = useMarketRanking({
    sort_by: "market_cap",
    order: "desc",
    limit: PAGE_SIZE,
    offset,
  })

  const coins = data?.data ?? []
  const total = data?.meta?.total ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)

  const toggleExpand = (symbol: string, rank: number) => {
    const key = symbol + rank
    setExpandedSymbol((prev) => (prev === key ? null : key))
  }

  return (
    <div className="tab-enter space-y-6">
      <div>
        <h1 className="text-xl font-bold text-fg-base">{t("ranking.title")}</h1>
        <p className="text-sm text-fg-subtle">{t("ranking.desc")}</p>
        <p className="text-xs text-fg-muted mt-1">{t("ranking.click_to_expand")}</p>
      </div>

      <div className="rounded border border-border-strong overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-12 text-center">#</TableHead>
                <TableHead>{t("ranking.name")}</TableHead>
                <TableHead className="text-right">{t("ranking.price")}</TableHead>
                <TableHead className="text-right">{t("ranking.change_24h")}</TableHead>
                <TableHead className="text-right hidden md:table-cell">{t("ranking.volume")}</TableHead>
                <TableHead className="text-right">{t("ranking.market_cap")}</TableHead>
                <TableHead className="text-right hidden lg:table-cell">{t("ranking.fdv")}</TableHead>
                <TableHead className="text-right hidden lg:table-cell">{t("ranking.supply")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-6 mx-auto" /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Skeleton className="size-6 rounded-full" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-14 ml-auto" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-fg-subtle">
                    {t("common.load_error")}
                  </TableCell>
                </TableRow>
              ) : coins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-fg-subtle">
                    {t("common.no_data")}
                  </TableCell>
                </TableRow>
              ) : (
                coins.map((coin) => {
                  const pct = formatPct(coin.change_24h_pct)
                  const key = coin.symbol + coin.rank
                  const isExpanded = expandedSymbol === key
                  return (
                    <>
                      <TableRow key={key} className={isExpanded ? "border-b-0 bg-bg-subtle/50" : ""}>
                        <TableCell className="text-center text-fg-subtle tabular-nums text-xs">
                          {coin.rank}
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => toggleExpand(coin.symbol, coin.rank)}
                            className="flex items-center gap-2 group"
                          >
                            {coin.image ? (
                              <img src={coin.image} alt={coin.name} className="size-6 rounded-full" />
                            ) : (
                              <div className="size-6 rounded-full bg-bg-subtle flex items-center justify-center text-[10px] font-semibold text-fg-subtle">
                                {coin.name.charAt(0)}
                              </div>
                            )}
                            <div className="min-w-0 text-left">
                              <div className="text-sm font-medium text-fg-base group-hover:text-brand-100 transition-colors flex items-center gap-1">
                                {coin.name}
                                <ChevronDown className={`size-3 text-fg-muted transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                              </div>
                              <div className="text-xs text-fg-subtle">{coin.symbol}</div>
                            </div>
                          </button>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-sm font-medium text-fg-base">
                          {formatPrice(coin.price_usd)}
                        </TableCell>
                        <TableCell className={`text-right tabular-nums text-sm font-medium ${pct.positive ? "text-visualizer-emerald-mint" : "text-visualizer-crimson-spark"}`}>
                          {pct.text}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-sm text-fg-subtle hidden md:table-cell">
                          ${formatCompact(coin.volume_24h_usd)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-sm font-medium text-fg-base">
                          ${formatCompact(coin.market_cap_usd)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-sm text-fg-subtle hidden lg:table-cell">
                          {coin.fdv != null ? "$" + formatCompact(coin.fdv) : "-"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-sm text-fg-subtle hidden lg:table-cell">
                          {coin.circulating_supply != null
                            ? formatCompact(coin.circulating_supply) + " " + coin.symbol
                            : "-"
                          }
                        </TableCell>
                      </TableRow>
                      {isExpanded && (
                        <tr key={key + "-expand"}>
                          <td colSpan={8} className="bg-bg-subtle/30 border-b border-border-base">
                            <ExpandedDetail coin={coin} />
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => { setPage((p) => Math.max(1, p - 1)); setExpandedSymbol(null) }}
            disabled={page <= 1}
            className="size-8 rounded-md bg-bg-subtle flex items-center justify-center hover:bg-bg-subtle-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="size-4 text-fg-base" />
          </button>
          <span className="text-sm text-fg-subtle tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); setExpandedSymbol(null) }}
            disabled={page >= totalPages}
            className="size-8 rounded-md bg-bg-subtle flex items-center justify-center hover:bg-bg-subtle-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="size-4 text-fg-base" />
          </button>
        </div>
      )}
    </div>
  )
}
