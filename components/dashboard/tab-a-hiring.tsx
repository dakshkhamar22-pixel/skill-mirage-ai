"use client"

import { useState } from "react"
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts"
import { useDataset } from "@/lib/useDataset"
import { CITIES } from "@/lib/data"
import { cn } from "@/lib/utils"
import { TrendingDown, TrendingUp, RefreshCw } from "lucide-react"

// ── Palette ────────────────────────────────────────────────────
const SECTOR_COLORS = ["#5B7CFF","#22C55E","#F59E0B","#F43F5E","#7C3AED","#06B6D4","#FB923C","#64748B"]
const SE_COLOR = "#5B7CFF"
const DS_COLOR = "#22C55E"
const ALL_COLOR = "#F59E0B"

// ── Tooltip ────────────────────────────────────────────────────
function LightTooltip({ active, payload, label }: {
  active?: boolean
  payload?: { name: string; value: number; color: string }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[rgba(31,41,55,0.10)] rounded-xl p-3 shadow-[0_4px_24px_rgba(91,124,255,0.12)] text-[11px]">
      <p className="font-bold text-[#1F2937] mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-[#6B7280]">{p.name}:</span>
          <span className="font-bold text-[#1F2937]">
            {typeof p.value === "number" ? p.value.toLocaleString("en-IN") : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Stat card ──────────────────────────────────────────────────
function StatCard({ label, value, sub, color = "#5B7CFF" }: {
  label: string; value: string; sub: string; color?: string
}) {
  return (
    <div className="glass-card rounded-2xl p-4 shadow-card">
      <div className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wider mb-1">{label}</div>
      <div className="text-xl font-extrabold" style={{ color }}>{value}</div>
      <div className="text-[10px] text-[#9CA3AF] mt-0.5">{sub}</div>
    </div>
  )
}

function Skeleton({ h = "76px" }: { h?: string }) {
  return <div className="glass-card rounded-2xl shadow-card animate-pulse bg-[#f3f4f6]" style={{ height: h }} />
}

// ── Month label "YYYY-MM" → "Nov '24" ─────────────────────────
function fmtMonth(m: string) {
  if (!m || m.length < 7) return m
  const [y, mo] = m.split("-")
  const date = new Date(Number(y), Number(mo) - 1, 1)
  return date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
}

const PERIODS = ["3m", "6m", "All"] as const
type Period = typeof PERIODS[number]

// ── Main ───────────────────────────────────────────────────────
export default function TabAHiring() {
  const [period,     setPeriod]     = useState<Period>("All")
  const [cityFilter, setCityFilter] = useState("All")
  const { data, loading, error, refetch } = useDataset()

  const all = data?.all
  const se  = data?.software_engineer
  const ds  = data?.data_scientist

  // ── 1. Total Jobs KPIs ────────────────────────────────────────
  const totalJobs = all?.total_active_jobs ?? 0
  const seTotal   = se?.total_active_jobs  ?? 0
  const dsTotal   = ds?.total_active_jobs  ?? 0
  const aiCount   = all?.ai_tagged_count   ?? 0
  const aiPct     = totalJobs > 0 ? +((aiCount / totalJobs) * 100).toFixed(1) : 0

  // ── 5. Hiring Trends (monthly, SE vs DS) ──────────────────────
  const allTrends = all?.hiring_trends ?? []
  const seTrends  = se?.hiring_trends  ?? []
  const dsTrends  = ds?.hiring_trends  ?? []

  // Build unified month index
  const monthSet = new Set([
    ...allTrends.map(t => t.month),
    ...seTrends.map(t => t.month),
    ...dsTrends.map(t => t.month),
  ])
  const sortedMonths = [...monthSet].sort()

  const seByMonth: Record<string, number> = {}
  const dsByMonth: Record<string, number> = {}
  for (const t of seTrends) seByMonth[t.month] = t.count
  for (const t of dsTrends) dsByMonth[t.month] = t.count

  let slicedMonths = sortedMonths
  if (period === "3m") slicedMonths = sortedMonths.slice(-3)
  if (period === "6m") slicedMonths = sortedMonths.slice(-6)

  const trendChartData = slicedMonths.map(month => ({
    label:              fmtMonth(month),
    "Software Engineer": seByMonth[month] ?? 0,
    "Data Scientist":    dsByMonth[month] ?? 0,
    "Combined":         (seByMonth[month] ?? 0) + (dsByMonth[month] ?? 0),
  }))

  // ── 2. Jobs by City (top 10, tier-filtered) ───────────────────
  const rawCityData = all?.jobs_by_city ?? []
  const topCities = rawCityData
    .map(({ city, count }) => {
      const record = CITIES.find(c => c.city === city)
      return { city, count, tier: record?.tier ?? 2 }
    })
    .filter(c => cityFilter === "All" || `Tier ${c.tier}` === cityFilter)
    .slice(0, 10)

  // ── 3. Jobs by Job Title (top 15 for bar chart) ───────────────
  const titleData = (all?.jobs_by_title ?? []).slice(0, 15).map(t => ({
    name:  t.title.length > 28 ? t.title.slice(0, 28) + "…" : t.title,
    count: t.count,
  }))

  // ── 4. Most Demanded Skills (top 10 shown in cards) ───────────
  const skillsData = all?.top_skills ?? []

  // ── Sector pie ────────────────────────────────────────────────
  const sectorData = (all?.jobs_by_sector ?? []).slice(0, 8).map((s, i) => ({
    sector: s.sector,
    count:  s.count,
    pct:    totalJobs > 0 ? +((s.count / totalJobs) * 100).toFixed(1) : 0,
    color:  SECTOR_COLORS[i % SECTOR_COLORS.length],
  }))

  // ── Top companies ─────────────────────────────────────────────
  const topCompanies = (all?.top_companies ?? []).slice(0, 10)

  return (
    <div className="flex flex-col gap-5">

      {/* Error banner */}
      {error && (
        <div className="rounded-2xl border border-[rgba(244,63,94,0.25)] bg-[rgba(244,63,94,0.05)] px-4 py-3 text-xs text-[#F43F5E] flex items-center gap-2">
          Failed to load dataset.
          <button onClick={refetch} className="flex items-center gap-1 underline font-semibold">
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* ── 1. KPI cards — Total Jobs ──────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[0,1,2,3].map(i => <Skeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total Active Jobs"
            value={totalJobs.toLocaleString("en-IN")}
            sub={`${seTotal} SE + ${dsTotal} DS`}
            color="#5B7CFF"
          />
          <StatCard
            label="Software Engineer"
            value={seTotal.toLocaleString("en-IN")}
            sub="naukri_software_engineer.csv"
            color="#22C55E"
          />
          <StatCard
            label="Data Scientist"
            value={dsTotal.toLocaleString("en-IN")}
            sub="naukri_data_scientist.csv"
            color="#06B6D4"
          />
          <StatCard
            label="AI-Tagged Roles"
            value={aiCount.toLocaleString("en-IN")}
            sub={`${aiPct}% of all postings`}
            color="#F59E0B"
          />
        </div>
      )}

      {/* Filter controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
        {/* Period selector */}
        <div className="flex items-center gap-0.5 p-1 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white shadow-sm">
          {PERIODS.map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                period === p ? "text-white" : "text-[#6B7280] hover:text-[#1F2937]"
              }`}
              style={period === p ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}
            >{p}</button>
          ))}
        </div>
        {/* City tier filter */}
        <div className="flex items-center gap-0.5 p-1 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white shadow-sm">
          {["All", "Tier 1", "Tier 2", "Tier 3"].map(t => (
            <button
              key={t}
              onClick={() => setCityFilter(t)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                cityFilter === t ? "bg-[#5B7CFF]/10 text-[#5B7CFF]" : "text-[#6B7280] hover:text-[#1F2937]"
              }`}
            >{t}</button>
          ))}
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white text-[#6B7280] hover:text-[#1F2937] text-xs font-semibold shadow-sm transition-all"
        >
          <RefreshCw className="w-3 h-3" /> Refresh Data
        </button>
      </div>

      {/* ── 5. Hiring Trends chart ─────────────────────────────── */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-[#1F2937]">Hiring Trends — Monthly Volume</h3>
          <p className="text-[11px] text-[#6B7280]">
            Job postings per month from both CSV files · {slicedMonths.length} months shown
          </p>
        </div>
        {loading ? (
          <Skeleton h="280px" />
        ) : trendChartData.length === 0 ? (
          <div className="h-[280px] flex items-center justify-center text-sm text-[#9CA3AF]">
            No trend data available in dataset.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendChartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,41,55,0.06)" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} width={32} allowDecimals={false} />
              <Tooltip content={<LightTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#6B7280" }} />
              <Line dataKey="Software Engineer" stroke={SE_COLOR}  strokeWidth={2.5} dot={false} />
              <Line dataKey="Data Scientist"    stroke={DS_COLOR}  strokeWidth={2.5} dot={false} />
              <Line dataKey="Combined"          stroke={ALL_COLOR} strokeWidth={2}   dot={false} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── 3. Jobs by Job Title ──────────────────────────────── */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Jobs by Job Title</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">Top 15 job titles by posting volume across both datasets</p>
        {loading ? (
          <Skeleton h="300px" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={titleData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={180} tick={{ fontSize: 9, fill: "#6B7280" }} axisLine={false} tickLine={false} />
              <Tooltip content={<LightTooltip />} />
              <Bar dataKey="count" name="Postings" fill="#7C3AED" radius={[0, 4, 4, 0]} maxBarSize={11} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── 2 & Sector. Jobs by City + Sector pie ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* 2. Jobs by City */}
        <div className="glass-card rounded-2xl p-5 shadow-card lg:col-span-3">
          <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Jobs by City</h3>
          <p className="text-[11px] text-[#6B7280] mb-4">
            Top {topCities.length} cities · colour = city tier
          </p>
          {loading ? (
            <Skeleton h="240px" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topCities} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="city" width={80} tick={{ fontSize: 10, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <Tooltip content={<LightTooltip />} />
                <Bar dataKey="count" name="Jobs" radius={[0, 3, 3, 0]} maxBarSize={11}>
                  {topCities.map((c, i) => (
                    <Cell key={i} fill={c.tier === 1 ? "#5B7CFF" : c.tier === 2 ? "#F59E0B" : "#22C55E"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
          <div className="flex items-center gap-4 mt-2">
            {[["Tier 1","#5B7CFF"],["Tier 2","#F59E0B"],["Tier 3","#22C55E"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: c }} />
                <span className="text-[10px] text-[#6B7280]">{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sector pie */}
        <div className="glass-card rounded-2xl p-5 shadow-card lg:col-span-2">
          <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Sector Distribution</h3>
          <p className="text-[11px] text-[#6B7280] mb-2">Share of total postings</p>
          {loading ? (
            <Skeleton h="160px" />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={sectorData} dataKey="count" nameKey="sector"
                  cx="50%" cy="50%" innerRadius={44} outerRadius={72} paddingAngle={2}>
                  {sectorData.map((_, i) => (
                    <Cell key={i} fill={SECTOR_COLORS[i % SECTOR_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const d = (payload[0] as { payload: typeof sectorData[0] }).payload
                  return (
                    <div className="bg-white border border-[rgba(31,41,55,0.10)] rounded-xl p-2.5 shadow-lg text-[11px]">
                      <p className="font-bold text-[#1F2937]">{d.sector}</p>
                      <p className="text-[#6B7280]">{d.count.toLocaleString("en-IN")} jobs · {d.pct}%</p>
                    </div>
                  )
                }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="flex flex-col gap-1 mt-1">
            {sectorData.slice(0, 5).map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: SECTOR_COLORS[i] }} />
                <span className="text-[10px] text-[#6B7280] flex-1 truncate">{s.sector}</span>
                <span className="text-[10px] font-bold text-[#374151]">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 4. Most Demanded Skills cards ─────────────────────── */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Most Demanded Skills</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">
          Top {Math.min(skillsData.length, 20)} skills ranked by posting count across all roles
        </p>
        {loading ? (
          <Skeleton h="120px" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {skillsData.slice(0, 20).map((skill, i) => {
              const max = skillsData[0]?.count || 1
              return (
                <div
                  key={skill.skill}
                  className="rounded-2xl p-3.5 border border-[rgba(31,41,55,0.08)] bg-white hover:border-[#5B7CFF]/30 transition-all"
                >
                  <div className="flex items-start justify-between mb-2 gap-1">
                    <span className="text-[11px] font-bold text-[#1F2937] leading-snug">{skill.skill}</span>
                    <span className="text-[9px] font-extrabold text-[#9CA3AF] shrink-0">#{i + 1}</span>
                  </div>
                  <div className="prog-bar">
                    <div
                      className="prog-fill"
                      style={{ width: `${(skill.count / max) * 100}%`, background: "#5B7CFF" }}
                    />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[9px] text-[#9CA3AF]">postings</span>
                    <span className="text-[9px] font-extrabold text-[#374151]">{skill.count}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* City intelligence table */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">City Intelligence Matrix</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">Job counts from CSV · market signals from master data</p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[rgba(31,41,55,0.08)]">
                {["City", "Tier", "Jobs (CSV)", "Growth", "Avg Salary", "AI Risk", "Sectors"].map(h => (
                  <th key={h} className="text-left py-2 px-2 text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider whitespace-nowrap first:pl-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CITIES
                .filter(c => cityFilter === "All" || `Tier ${c.tier}` === cityFilter)
                .map(city => {
                  const csvCount = rawCityData.find(r => r.city === city.city)?.count ?? 0
                  const riskColor = city.ai_vulnerability >= 60 ? "#F43F5E" : city.ai_vulnerability >= 40 ? "#F59E0B" : "#22C55E"
                  return (
                    <tr key={city.city} className="border-b border-[rgba(31,41,55,0.05)] hover:bg-[#5B7CFF]/[0.02] transition-colors">
                      <td className="py-2 px-2 pl-0 font-semibold text-[#1F2937] whitespace-nowrap">{city.city}</td>
                      <td className="py-2 px-2">
                        <span className={cn("chip text-[9px]",
                          city.tier === 1 ? "border-[#5B7CFF]/30 text-[#5B7CFF] bg-[#5B7CFF]/[0.08]" :
                          city.tier === 2 ? "border-[#F59E0B]/30 text-[#F59E0B] bg-[#F59E0B]/[0.08]" :
                          "border-[#22C55E]/30 text-[#22C55E] bg-[#22C55E]/[0.08]"
                        )}>T{city.tier}</span>
                      </td>
                      <td className="py-2 px-2 font-mono">
                        {csvCount > 0
                          ? <span className="font-extrabold text-[#5B7CFF]">{csvCount}</span>
                          : <span className="text-[#9CA3AF]">—</span>}
                      </td>
                      <td className="py-2 px-2">
                        <span className={cn("flex items-center gap-1 font-mono text-[11px]", city.growth_pct >= 0 ? "text-[#22C55E]" : "text-[#F43F5E]")}>
                          {city.growth_pct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {city.growth_pct > 0 ? "+" : ""}{city.growth_pct}%
                        </span>
                      </td>
                      <td className="py-2 px-2 font-mono text-[#374151]">{(city.avg_salary / 100000).toFixed(1)}L</td>
                      <td className="py-2 px-2">
                        <div className="flex items-center gap-2">
                          <div className="w-12 prog-bar">
                            <div className="prog-fill" style={{ width: `${city.ai_vulnerability}%`, background: riskColor }} />
                          </div>
                          <span className="font-mono text-[11px]" style={{ color: riskColor }}>{city.ai_vulnerability}</span>
                        </div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="flex gap-1 flex-wrap">
                          {city.top_sectors.slice(0, 2).map(s => (
                            <span key={s} className="chip border-[rgba(31,41,55,0.10)] text-[#6B7280] text-[9px]">{s}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top companies */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-4">Top Hiring Companies</h3>
        {loading ? (
          <Skeleton h="80px" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {topCompanies.map(co => (
              <div key={co.company} className="p-3 rounded-xl border border-[rgba(31,41,55,0.08)] bg-white flex flex-col gap-1 hover:border-[#5B7CFF]/40 transition-all">
                <span className="text-xs font-semibold text-[#374151] truncate">{co.company}</span>
                <span className="text-lg font-extrabold text-[#5B7CFF]">{co.count}</span>
                <span className="text-[10px] text-[#9CA3AF]">postings</span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
