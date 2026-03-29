import { createContext, useContext, useState, useEffect, useCallback } from "react"
import type { ReactNode } from "react"

export type Lang = "en" | "ko"

const translations = {
  // Navigation
  "nav.home": { en: "Home", ko: "Home" },
  "nav.ranking": { en: "Coin Ranking", ko: "Coin Ranking" },
  "nav.meta": { en: "Coin Meta", ko: "Coin Meta" },

  // Home page
  "home.title": { en: "Coin Lookup", ko: "Coin Lookup" },
  "home.desc": {
    en: "Search by coin name or ticker to view price, market cap, supply, revenue, and links.",
    ko: "코인 이름이나 티커를 검색하면 가격, 시총, 공급량, 수익, 링크 등을 한눈에 확인할 수 있습니다.",
  },
  "home.search_placeholder": {
    en: "Search coin name or ticker... (e.g. BTC, Ethereum)",
    ko: "코인 이름 또는 티커 검색... (예: BTC, Ethereum)",
  },

  // Detail labels
  "detail.market_cap": { en: "Market Cap", ko: "시가총액" },
  "detail.fdv": { en: "FDV", ko: "완전희석가치(FDV)" },
  "detail.circulating_supply": { en: "Circulating Supply", ko: "유통량" },
  "detail.volume_24h": { en: "24h Volume", ko: "24시간 거래량" },
  "detail.range_24h": { en: "24h Range", ko: "24시간 범위" },
  "detail.change_7d": { en: "7d Change", ko: "7일 변동률" },
  "detail.change_30d": { en: "30d Change", ko: "30일 변동률" },
  "detail.ath": { en: "All-Time High", ko: "역대 최고가(ATH)" },
  "detail.atl": { en: "All-Time Low", ko: "역대 최저가(ATL)" },
  "detail.total_supply": { en: "Total Supply", ko: "총 공급량" },
  "detail.chains": { en: "Chains", ko: "체인" },
  "detail.links": { en: "Links", ko: "링크" },
  "detail.website": { en: "Website", ko: "웹사이트" },
  "detail.x_followers": { en: "X Followers", ko: "X 팔로워" },
  "detail.discord_members": { en: "Discord Members", ko: "Discord 멤버" },
  "detail.telegram": { en: "Telegram", ko: "Telegram" },
  "detail.max_supply": { en: "Max Supply", ko: "최대 공급량" },
  "detail.supply_ratio": { en: "Supply Ratio", ko: "공급 비율" },

  // Ranking page
  "ranking.title": { en: "Coin Ranking", ko: "Coin Ranking" },
  "ranking.desc": {
    en: "Top cryptocurrencies ranked by market capitalization.",
    ko: "시가총액 기준 암호화폐 순위를 확인하세요.",
  },
  "ranking.name": { en: "Name", ko: "이름" },
  "ranking.price": { en: "Price", ko: "가격" },
  "ranking.change_24h": { en: "24h Change", ko: "24시간 변동" },
  "ranking.volume": { en: "24h Volume", ko: "24시간 거래량" },
  "ranking.market_cap": { en: "Market Cap", ko: "시가총액" },
  "ranking.fdv": { en: "FDV", ko: "FDV" },
  "ranking.supply": { en: "Circulating Supply", ko: "유통량" },
  "ranking.click_to_expand": { en: "Click name to view details", ko: "이름을 클릭하면 상세 정보를 볼 수 있습니다" },

  // Expanded detail
  "expand.price_chart": { en: "Price Chart (30D)", ko: "가격 차트 (30일)" },
  "expand.official_links": { en: "Official Links", ko: "공식 링크" },
  "expand.supply_detail": { en: "Supply Details", ko: "공급량 상세" },
  "expand.total_supply": { en: "Total Supply", ko: "총 공급량" },
  "expand.total_supply_desc": {
    en: "The total amount of tokens that have been created, including those that are locked, reserved, or burned.",
    ko: "발행된 전체 토큰 수량입니다. 잠긴 물량, 예약분, 소각분을 포함합니다.",
  },
  "expand.circulating_supply": { en: "Circulating Supply", ko: "유통 공급량" },
  "expand.circulating_supply_desc": {
    en: "The number of tokens currently available for trading in the open market.",
    ko: "현재 시장에서 자유롭게 거래 가능한 토큰 수량입니다.",
  },
  "expand.max_supply": { en: "Max Supply", ko: "최대 공급량" },
  "expand.max_supply_desc": {
    en: "The maximum number of tokens that can ever exist. Some tokens have no max supply.",
    ko: "발행 가능한 최대 토큰 수량입니다. 일부 토큰은 최대 공급량이 정해져 있지 않습니다.",
  },
  "expand.supply_change_reasons": { en: "Why supply can change", ko: "공급량이 변동되는 이유" },
  "expand.supply_change_desc": {
    en: "Token supply can change due to: token burns (reducing supply), new minting/inflation schedules, vesting unlocks releasing team/investor tokens, staking rewards, or governance decisions. Deflationary tokens regularly burn a portion of fees, while inflationary tokens may mint new tokens as block rewards or liquidity incentives.",
    ko: "토큰 공급량은 다음과 같은 이유로 변동될 수 있습니다: 토큰 소각(공급량 감소), 신규 발행/인플레이션 스케줄, 베스팅 해제로 인한 팀/투자자 토큰 풀림, 스테이킹 보상, 거버넌스 투표에 의한 결정 등. 디플레이션 토큰은 수수료의 일부를 정기적으로 소각하고, 인플레이션 토큰은 블록 보상이나 유동성 인센티브로 새 토큰을 발행할 수 있습니다.",
  },
  "expand.no_max_supply": { en: "No max supply limit", ko: "최대 공급량 제한 없음" },
  "expand.of_max": { en: "of max supply in circulation", ko: "최대 공급량 중 유통 비율" },
  "expand.of_total": { en: "of total supply in circulation", ko: "총 공급량 중 유통 비율" },

  // Meta page
  "meta.title": { en: "Coin Meta", ko: "Coin Meta" },
  "meta.desc": {
    en: "Browse coins grouped by narrative. Select a category below.",
    ko: "내러티브별로 분류된 코인을 탐색하세요. 아래에서 카테고리를 선택하세요.",
  },
  "meta.top_by_mcap": { en: "Top coins by market cap", ko: "시가총액 순 코인" },

  // Common
  "common.no_data": { en: "No data available.", ko: "데이터가 없습니다." },
  "common.load_error": { en: "Failed to load data.", ko: "데이터 로딩에 실패했습니다." },
  "common.na": { en: "-", ko: "-" },
} as const

type TransKey = keyof typeof translations

interface I18nContextType {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: TransKey) => string
}

const I18nContext = createContext<I18nContextType>({
  lang: "en",
  setLang: () => {},
  t: (key) => translations[key]?.en ?? key,
})

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en")

  useEffect(() => {
    const stored = localStorage.getItem("coinview-lang")
    if (stored === "ko" || stored === "en") {
      setLangState(stored)
    }
  }, [])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    localStorage.setItem("coinview-lang", l)
  }, [])

  const t = useCallback(
    (key: TransKey) => {
      const entry = translations[key]
      if (!entry) return key
      return entry[lang] ?? entry.en ?? key
    },
    [lang]
  )

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  return useContext(I18nContext)
}
