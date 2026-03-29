import { useMemo, useRef } from "react"
import ReactECharts from "echarts-for-react"
import { useMarketPrice } from "@/lib/api"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPrice } from "@/lib/format"

interface PriceChartProps {
  symbol: string
  isDark: boolean
}

export function PriceChart({ symbol, isDark }: PriceChartProps) {
  const chartRef = useRef<ReactECharts>(null)
  const { data, isLoading } = useMarketPrice(
    { symbol, time_range: "30d" },
    { enabled: !!symbol }
  )

  const points = data?.data ?? []

  const option = useMemo(() => {
    if (points.length === 0) return {}

    const tooltipBg = isDark ? "#171717" : "#fff"
    const tooltipBorder = isDark ? "rgba(255,255,255,0.12)" : "rgba(42,42,42,0.08)"
    const fgBase = isDark ? "#e7e7e7" : "#212121"
    const fgSubtle = isDark ? "#aaaaaa" : "#7a7a7a"
    const axisLabelColor = fgSubtle
    const axisLineColor = isDark ? "#aaaaaa" : "#7a7a7a"
    const splitLineColor = isDark ? "rgba(255,255,255,0.12)" : "#f0f0f0"

    const dates = points.map((p) => {
      const d = new Date(p.timestamp * 1000)
      return `${d.getMonth() + 1}/${d.getDate()}`
    })
    const values = points.map((p) => p.value)

    return {
      animation: true,
      animationDuration: 300,
      animationEasing: "cubicOut",
      color: ["#FD4B96"],
      grid: { left: 56, right: 16, top: 12, bottom: 28 },
      tooltip: {
        trigger: "axis",
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        borderWidth: 1,
        padding: [8, 12],
        textStyle: { color: fgBase, fontSize: 12 },
        transitionDuration: 0.15,
        extraCssText: "border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0," + (isDark ? "0.4" : "0.08") + ");",
        formatter: (params: any) => {
          const p = params[0]
          return (
            `<div style="font-weight:600;font-size:12px;color:${fgBase};margin-bottom:4px">${p.axisValueLabel}</div>` +
            `<div style="display:flex;justify-content:space-between;align-items:center;gap:16px">` +
            `<div style="display:flex;align-items:center;gap:6px">` +
            `<span style="display:inline-block;width:12px;height:2.5px;border-radius:1px;background:${p.color}"></span>` +
            `<span style="color:${fgSubtle};font-size:12px">Price</span>` +
            `</div>` +
            `<span style="font-weight:600;font-size:12px;color:${fgBase}">${formatPrice(p.value)}</span>` +
            `</div>`
          )
        },
      },
      xAxis: {
        type: "category",
        data: dates,
        axisLine: { show: true, lineStyle: { color: axisLineColor, width: 1 } },
        axisLabel: { color: axisLabelColor, fontSize: 10 },
        axisTick: { show: false },
      },
      yAxis: {
        type: "value",
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: axisLabelColor,
          fontSize: 10,
          formatter: (v: number) => {
            if (v >= 1e9) return (v / 1e9).toFixed(1) + "B"
            if (v >= 1e6) return (v / 1e6).toFixed(1) + "M"
            if (v >= 1e3) return (v / 1e3).toFixed(1) + "K"
            if (v >= 1) return v.toFixed(0)
            return v.toFixed(4)
          },
        },
        splitLine: { lineStyle: { type: "dashed", color: splitLineColor } },
      },
      series: [
        {
          type: "line",
          data: values,
          symbol: "none",
          smooth: false,
          lineStyle: { width: 1.5 },
          areaStyle: {
            color: {
              type: "linear",
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: isDark ? "rgba(253,75,150,0.2)" : "rgba(253,75,150,0.15)" },
                { offset: 1, color: "rgba(253,75,150,0)" },
              ],
            },
          },
        },
      ],
    }
  }, [points, isDark])

  if (isLoading) {
    return <Skeleton className="w-full h-[200px]" />
  }

  if (points.length === 0) {
    return (
      <div className="w-full h-[200px] flex items-center justify-center text-xs text-fg-subtle">
        No chart data
      </div>
    )
  }

  return (
    <ReactECharts
      ref={chartRef}
      option={option}
      style={{ height: "200px", width: "100%" }}
      opts={{ renderer: "canvas" }}
    />
  )
}
