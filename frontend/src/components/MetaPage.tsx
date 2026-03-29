import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { useMarketRanking } from "@/lib/api"
import { formatPrice, formatCompact, formatPct } from "@/lib/format"
import { useI18n, type Lang } from "@/lib/i18n"

// Narrative descriptions per category, in both languages
const NARRATIVE_DESC: Record<string, { en: string; ko: string }> = {
  l1: {
    en: "Layer 1 blockchains are the base-layer networks (e.g. Ethereum, Solana, Bitcoin) that process and finalize transactions on their own chain. They provide the security and consensus foundation for the entire ecosystem.",
    ko: "레이어 1 블록체인은 자체 체인에서 트랜잭션을 처리하고 완결하는 기반 네트워크(예: Ethereum, Solana, Bitcoin)입니다. 전체 생태계의 보안과 합의 기반을 제공합니다.",
  },
  l2: {
    en: "Layer 2 solutions are built on top of Layer 1 blockchains to improve scalability and reduce transaction costs. They process transactions off the main chain while inheriting its security (e.g. Arbitrum, Optimism, zkSync).",
    ko: "레이어 2 솔루션은 확장성을 높이고 수수료를 줄이기 위해 레이어 1 위에 구축됩니다. 메인 체인의 보안을 유지하면서 트랜잭션을 오프체인에서 처리합니다 (예: Arbitrum, Optimism, zkSync).",
  },
  defi: {
    en: "DeFi (Decentralized Finance) protocols enable financial services like lending, borrowing, trading, and yield farming without traditional intermediaries. Smart contracts replace banks and brokerages.",
    ko: "DeFi(탈중앙화 금융)는 기존 중개기관 없이 대출, 차입, 거래, 이자 농사 등의 금융 서비스를 제공하는 프로토콜입니다. 스마트 컨트랙트가 은행과 증권사를 대체합니다.",
  },
  meme: {
    en: "Meme coins are cryptocurrencies that originated from internet memes or jokes. While they started as humorous projects, some have developed large communities and significant market caps (e.g. DOGE, SHIB, PEPE).",
    ko: "밈코인은 인터넷 밈이나 유머에서 시작된 암호화폐입니다. 재미 목적으로 시작됐지만, 일부는 대규모 커뮤니티와 상당한 시총을 형성했습니다 (예: DOGE, SHIB, PEPE).",
  },
  ai: {
    en: "AI-focused crypto projects integrate artificial intelligence with blockchain technology — from decentralized compute networks and AI model marketplaces to autonomous agent infrastructure.",
    ko: "AI 관련 크립토 프로젝트는 인공지능과 블록체인을 결합합니다. 탈중앙화 컴퓨팅 네트워크, AI 모델 마켓플레이스, 자율 에이전트 인프라 등을 포함합니다.",
  },
  ai_agents: {
    en: "AI Agent tokens power autonomous software agents that can execute on-chain tasks, manage portfolios, and interact with DeFi protocols — the intersection of AI autonomy and crypto rails.",
    ko: "AI 에이전트 토큰은 온체인 작업을 실행하고, 포트폴리오를 관리하며, DeFi 프로토콜과 상호작용하는 자율 소프트웨어 에이전트를 구동합니다.",
  },
  gaming: {
    en: "GameFi and blockchain gaming projects combine gaming with tokenized economies. Players can earn, trade, and own in-game assets as NFTs or fungible tokens with real-world value.",
    ko: "GameFi와 블록체인 게임은 게임과 토큰 경제를 결합합니다. 플레이어는 인게임 자산을 NFT나 토큰으로 획득, 거래, 소유할 수 있으며 실제 가치를 지닙니다.",
  },
  stablecoin: {
    en: "Stablecoins are cryptocurrencies pegged to a stable asset like the US Dollar. They provide price stability for trading, payments, and DeFi activities (e.g. USDT, USDC, DAI).",
    ko: "스테이블코인은 미국 달러 같은 안정 자산에 가치가 고정된 암호화폐입니다. 거래, 결제, DeFi 활동에 가격 안정성을 제공합니다 (예: USDT, USDC, DAI).",
  },
  rwa: {
    en: "RWA (Real World Asset) tokens represent real-world assets like bonds, real estate, commodities, and treasuries on the blockchain, bridging traditional finance with DeFi.",
    ko: "RWA(실물자산) 토큰은 채권, 부동산, 원자재, 국채 등 실물 자산을 블록체인 위에 토큰화한 것으로, 전통 금융과 DeFi를 연결합니다.",
  },
  depin: {
    en: "DePIN (Decentralized Physical Infrastructure Networks) incentivize building real-world infrastructure — wireless networks, storage, sensors, energy grids — using crypto token rewards.",
    ko: "DePIN(탈중앙화 물리 인프라 네트워크)은 무선 네트워크, 스토리지, 센서, 에너지 그리드 등 실물 인프라 구축을 크립토 토큰 보상으로 인센티브화합니다.",
  },
  sol_eco: {
    en: "The Solana ecosystem includes all tokens and projects built on the Solana blockchain — known for high throughput, low fees, and a vibrant DeFi and NFT community.",
    ko: "솔라나 생태계는 솔라나 블록체인 위에 구축된 모든 토큰과 프로젝트를 포함합니다. 높은 처리량, 저렴한 수수료, 활발한 DeFi/NFT 커뮤니티로 유명합니다.",
  },
  base_eco: {
    en: "The Base ecosystem consists of tokens and projects on Base — Coinbase's Layer 2 network built on Optimism. It benefits from Coinbase's user base and strong developer ecosystem.",
    ko: "Base 생태계는 Coinbase의 레이어 2 네트워크인 Base 위의 토큰과 프로젝트입니다. Coinbase의 사용자 기반과 강력한 개발자 생태계의 혜택을 받습니다.",
  },
  lst: {
    en: "LST (Liquid Staking Tokens) represent staked assets that remain liquid and tradeable. Users earn staking rewards while using these tokens in DeFi (e.g. stETH, rETH, mSOL).",
    ko: "LST(리퀴드 스테이킹 토큰)은 스테이킹된 자산을 유동적이고 거래 가능하게 만든 토큰입니다. 사용자는 스테이킹 보상을 받으면서 DeFi에서도 활용할 수 있습니다 (예: stETH, rETH, mSOL).",
  },
}

const META_CATEGORIES: {
  key: string
  label: string
  category: "MEME" | "AI" | "AI_AGENTS" | "L1" | "L2" | "DEFI" | "GAMING" | "STABLECOIN" | "RWA" | "DEPIN" | "SOL_ECO" | "BASE_ECO" | "LST"
  color: string
}[] = [
  { key: "l1", label: "Layer 1", category: "L1", color: "bg-tag-blue-10 text-tag-blue-100" },
  { key: "l2", label: "Layer 2", category: "L2", color: "bg-tag-purple-10 text-tag-purple-100" },
  { key: "defi", label: "DeFi", category: "DEFI", color: "bg-tag-cyan-10 text-tag-cyan-100" },
  { key: "meme", label: "Meme", category: "MEME", color: "bg-tag-pink-10 text-tag-pink-100" },
  { key: "ai", label: "AI", category: "AI", color: "bg-tag-orange-10 text-tag-orange-100" },
  { key: "ai_agents", label: "AI Agents", category: "AI_AGENTS", color: "bg-tag-yellow-10 text-tag-yellow-100" },
  { key: "gaming", label: "Gaming", category: "GAMING", color: "bg-tag-pink-10 text-tag-pink-100" },
  { key: "stablecoin", label: "Stablecoin", category: "STABLECOIN", color: "bg-tag-cyan-10 text-tag-cyan-100" },
  { key: "rwa", label: "RWA", category: "RWA", color: "bg-tag-yellow-10 text-tag-yellow-100" },
  { key: "depin", label: "DePIN", category: "DEPIN", color: "bg-tag-orange-10 text-tag-orange-100" },
  { key: "sol_eco", label: "Solana Eco", category: "SOL_ECO", color: "bg-tag-purple-10 text-tag-purple-100" },
  { key: "base_eco", label: "Base Eco", category: "BASE_ECO", color: "bg-tag-blue-10 text-tag-blue-100" },
  { key: "lst", label: "LST", category: "LST", color: "bg-tag-cyan-10 text-tag-cyan-100" },
]

function CategoryTable({ category }: { category: typeof META_CATEGORIES[number] }) {
  const { t, lang } = useI18n()
  const { data, isLoading, error } = useMarketRanking({
    sort_by: "market_cap",
    order: "desc",
    category: category.category,
    limit: 20,
    offset: 0,
  })

  const coins = data?.data ?? []

  const globalRankLabel = lang === "ko" ? "Overall Rank" : "Overall Rank"

  return (
    <div className="rounded border border-border-strong overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10 text-center">#</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-center w-20">{globalRankLabel}</TableHead>
              <TableHead className="text-right">24h</TableHead>
              <TableHead className="text-right hidden md:table-cell">Market Cap</TableHead>
              <TableHead className="text-right hidden md:table-cell">24h Volume</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-5 mx-auto" /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-5 rounded-full" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-14 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-8 mx-auto" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-14 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-fg-subtle text-sm">
                  {t("common.load_error")}
                </TableCell>
              </TableRow>
            ) : coins.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-fg-subtle text-sm">
                  {t("common.no_data")}
                </TableCell>
              </TableRow>
            ) : (
              coins.map((coin, idx) => {
                const pct = formatPct(coin.change_24h_pct)
                return (
                  <TableRow key={coin.symbol + coin.rank}>
                    <TableCell className="text-center text-fg-subtle tabular-nums text-xs">
                      {idx + 1}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {coin.image ? (
                          <img src={coin.image} alt={coin.name} className="size-5 rounded-full" />
                        ) : (
                          <div className="size-5 rounded-full bg-bg-subtle flex items-center justify-center text-[10px] font-semibold text-fg-subtle">
                            {coin.name.charAt(0)}
                          </div>
                        )}
                        <span className="text-sm font-medium text-fg-base">{coin.name}</span>
                        <span className="text-xs text-fg-subtle">{coin.symbol}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm text-fg-base">
                      {formatPrice(coin.price_usd)}
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center justify-center h-5 min-w-[28px] px-1.5 rounded bg-bg-subtle text-xs font-semibold text-fg-subtle tabular-nums">
                        #{coin.rank}
                      </span>
                    </TableCell>
                    <TableCell className={`text-right tabular-nums text-sm font-medium ${pct.positive ? "text-visualizer-emerald-mint" : "text-visualizer-crimson-spark"}`}>
                      {pct.text}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm text-fg-subtle hidden md:table-cell">
                      ${formatCompact(coin.market_cap_usd)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sm text-fg-subtle hidden md:table-cell">
                      ${formatCompact(coin.volume_24h_usd)}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export function MetaPage() {
  const { t, lang } = useI18n()
  const [selected, setSelected] = useState(META_CATEGORIES[0].key)
  const selectedMeta = META_CATEGORIES.find((m) => m.key === selected) ?? META_CATEGORIES[0]

  const desc = NARRATIVE_DESC[selectedMeta.key]
  const narrativeText = desc ? desc[lang] : ""

  return (
    <div className="tab-enter space-y-6">
      <div>
        <h1 className="text-xl font-bold text-fg-base">{t("meta.title")}</h1>
        <p className="text-sm text-fg-subtle">{t("meta.desc")}</p>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        {META_CATEGORIES.map((meta) => {
          const isActive = meta.key === selected
          return (
            <button
              key={meta.key}
              onClick={() => setSelected(meta.key)}
              className={`h-7 px-3 text-xs font-medium rounded-full transition-colors ${
                isActive
                  ? "bg-fg-base text-background"
                  : "bg-bg-subtle text-fg-subtle hover:bg-bg-subtle-hover hover:text-fg-base"
              }`}
            >
              {meta.label}
            </button>
          )
        })}
      </div>

      {/* Category content */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className={`${selectedMeta.color} rounded-md h-5 px-1.5 text-xs inline-flex items-center`}>
            {selectedMeta.label}
          </span>
          <span className="text-sm text-fg-subtle">{t("meta.top_by_mcap")}</span>
        </div>

        {/* Narrative description */}
        {narrativeText && (
          <p className="text-sm text-fg-subtle leading-relaxed mb-4">{narrativeText}</p>
        )}

        <CategoryTable key={selectedMeta.key} category={selectedMeta} />
      </div>
    </div>
  )
}
