/** Format large numbers compactly: 1234567 -> "1.23M" */
export function formatCompact(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return "-"
  const abs = Math.abs(value)
  if (abs >= 1e12) return (value / 1e12).toFixed(2) + "T"
  if (abs >= 1e9) return (value / 1e9).toFixed(2) + "B"
  if (abs >= 1e6) return (value / 1e6).toFixed(2) + "M"
  if (abs >= 1e3) return (value / 1e3).toFixed(2) + "K"
  return value.toFixed(2)
}

/** Format USD price with appropriate decimals */
export function formatPrice(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return "-"
  if (value >= 1) return "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (value >= 0.01) return "$" + value.toFixed(4)
  return "$" + value.toFixed(6)
}

/** Format percentage with color indicator */
export function formatPct(value: number | undefined | null): { text: string; positive: boolean } {
  if (value == null || isNaN(value)) return { text: "-", positive: true }
  const positive = value >= 0
  return {
    text: (positive ? "+" : "") + value.toFixed(2) + "%",
    positive,
  }
}

/** Format supply numbers with commas */
export function formatSupply(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return "-"
  return value.toLocaleString("en-US", { maximumFractionDigits: 0 })
}
