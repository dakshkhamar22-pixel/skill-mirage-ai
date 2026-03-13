"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, MapPin, Building2 } from "lucide-react"
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell
} from "recharts"
import { HIRING_TREND_MONTHLY, HIRING_TREND_WEEKLY, CITIES, SECTOR_DISTRIBUTION, TOP_COMPANIES } from "@/lib/data"

const FILTERS = ["7 days", "30 days", "90 days", "1 year"]

const SECTOR_COLORS: Record<string, string> = {
  it: "#00d4ff", bpo: "#ff4757", finance: "#f5a623",
  manufacturing: "#00d68f", healthcare: "#a78bfa", ecomm: "#fb923c"
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <p className="font-semibold text-foreground mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-muted-foreground capitalize">{p.name}:</span>
          <span className="font-semibold text-foreground">{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

function CityHeatGrid() {
  const sorted = [...CITIES].sort((a, b) => b.job_count - a.job_count)
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
      {sorted.map(city => {
        const color =
          city.ai_vulnerability >= 70 ? "#ff4757" :
          city.ai_vulnerability >= 50 ? "#f5a623" :
          city.ai_vulnerability >= 35 ? "#fbbf24" : "#00d68f"
        const bg = `${color}14`
        const border = `${color}30`
        return (
          <div key={city.city} className="rounded-lg p-3" style={{ background: bg, border: `1px solid ${border}` }}>
            <div className="flex items-start justify-between mb-1">
              <span className="text-xs font-semibold text-foreground leading-tight">{city.city}</span>
              <span className="chip text-[9px]" style={{ color, borderColor: `${color}50`, background: `${color}18` }}>
                T{city.tier}
              </span>
            </div>
            <div className="text-sm font-bold" style={{ color }}>{city.job_count.toLocaleString()}</div>
            <div className="text-[10px] text-muted-foreground">{city.growth_pct > 0 ? "+" : ""}{city.growth_pct}% growth</div>
            <div className="prog-bar mt-2">
              <div className="prog-fill" style={{ width: `${(city.job_count / 50000) * 100}%`, background: color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function TabHiringTrends() {
  const [filter, setFilter] = useState("1 year")
  const [chartView, setChartView] = useState<"line" | "bar">("line")

  const chartData = filter === "7 days" || filter === "30 days"
    ? HIRING_TREND_WEEKLY.slice(-4).map(w => ({ name: w.week, IT: w.ai_jobs * 8, BPO: w.bpo * 6, Finance: Math.floor(w.postings * 0.18), Manufacturing: Math.floor(w.postings * 0.12), Healthcare: Math.floor(w.postings * 0.08) }))
    : filter === "90 days"
    ? HIRING_TREND_MONTHLY.slice(-3).map(m => ({ name: m.month, IT: m.it, BPO: m.bpo, Finance: m.finance, Manufacturing: m.manufacturing, Healthcare: m.healthcare }))
    : HIRING_TREND_MONTHLY.map(m => ({ name: m.month, IT: m.it, BPO: m.bpo, Finance: m.finance, Manufacturing: m.manufacturing, Healthcare: m.healthcare }))

  const latestMonth = HIRING_TREND_MONTHLY[HIRING_TREND_MONTHLY.length - 1]
  const prevMonth   = HIRING_TREND_MONTHLY[HIRING_TREND_MONTHLY.length - 2]
  const itGrowth    = (((latestMonth.it - prevMonth.it) / prevMonth.it) * 100).toFixed(1)
  const bpoDecline  = (((latestMonth.bpo - prevMonth.bpo) / prevMonth.bpo) * 100).toFixed(1)

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Active Jobs",    value: "4,34,718",    delta: "+8.2%",  up: true,  color: "#00d4ff" },
          { label: "IT Sector",            value: `${(latestMonth.it/1000).toFixed(0)}K`, delta: `+${itGrowth}%`, up: true,  color: "#00d68f" },
          { label: "BPO Sector",           value: `${(latestMonth.bpo/1000).toFixed(0)}K`, delta: `${bpoDecline}%`, up: false, color: "#ff4757" },
          { label: "New AI-Specific Jobs", value: "4,480",       delta: "+14.6%", up: true,  color: "#f5a623" },
        ].map(kpi => (
          <div key={kpi.label} className="glass-card rounded-xl p-4">
            <div className="text-xs text-muted-foreground mb-1">{kpi.label}</div>
            <div className="text-2xl font-bold text-foreground mb-1" style={{ color: kpi.color }}>{kpi.value}</div>
            <div className={`flex items-center gap-1 text-xs font-semibold ${kpi.up ? "text-emerald-400" : "text-red-400"}`}
              style={{ color: kpi.up ? "#00d68f" : "#ff4757" }}>
              {kpi.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {kpi.delta} vs last period
            </div>
          </div>
        ))}
      </div>

      {/* Filter + view toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f ? "text-primary bg-primary/10 border border-primary/20" : "text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent"
              }`}
            >{f}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {(["line", "bar"] as const).map(v => (
            <button key={v} onClick={() => setChartView(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                chartView === v ? "text-primary bg-primary/10 border border-primary/20" : "text-muted-foreground hover:bg-secondary border border-transparent"
              }`}
            >{v} chart</button>
          ))}
        </div>
      </div>

      {/* Main chart */}
      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Sector Hiring Trends</h3>
          <span className="ml-auto text-xs text-muted-foreground">Jobs posted</span>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          {chartView === "line" ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {Object.entries(SECTOR_COLORS).map(([key, color]) => (
                <Line key={key} type="monotone" dataKey={key.charAt(0).toUpperCase() + key.slice(1)} stroke={color} strokeWidth={2} dot={{ r: 3 }} />
              ))}
            </LineChart>
          ) : (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {Object.entries(SECTOR_COLORS).map(([key, color]) => (
                <Bar key={key} dataKey={key.charAt(0).toUpperCase() + key.slice(1)} fill={color} radius={[2, 2, 0, 0]} />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sector pie */}
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 size={16} className="text-accent" />
            <h3 className="text-sm font-semibold text-foreground">Jobs by Sector (Current)</h3>
          </div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={SECTOR_DISTRIBUTION} dataKey="count" innerRadius={45} outerRadius={72} paddingAngle={2}>
                  {SECTOR_DISTRIBUTION.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => v.toLocaleString()} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {SECTOR_DISTRIBUTION.map(s => (
                <div key={s.sector} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="text-xs text-muted-foreground flex-1 truncate">{s.sector}</span>
                  <span className="text-xs font-semibold text-foreground">{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top companies */}
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 size={16} className="text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Top Hiring Companies</h3>
          </div>
          <div className="space-y-3">
            {TOP_COMPANIES.map((co, i) => (
              <div key={co.company} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-foreground">{co.company}</span>
                    <div className="flex items-center gap-1 text-xs font-semibold" style={{ color: "#00d68f" }}>
                      <TrendingUp size={10} />
                      +{co.growth}%
                    </div>
                  </div>
                  <div className="prog-bar">
                    <div className="prog-fill" style={{ width: `${(co.jobs / 5000) * 100}%`, background: "#00d4ff" }} />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground w-12 text-right">{co.jobs.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* City heatmap grid */}
      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <MapPin size={16} className="text-accent" />
          <h3 className="text-sm font-semibold text-foreground">City Hiring Heatmap (25 Cities)</h3>
          <div className="ml-auto flex items-center gap-3 text-[10px]">
            {[["#ff4757","Critical"],["#f5a623","High"],["#fbbf24","Med"],["#00d68f","Low"]].map(([c,l]) => (
              <span key={l} className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: c }} />{l}</span>
            ))}
          </div>
        </div>
        <CityHeatGrid />
      </div>
    </div>
  )
}
