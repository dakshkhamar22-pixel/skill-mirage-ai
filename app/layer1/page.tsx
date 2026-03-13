"use client"

import { useState } from "react"
import Nav from "@/components/nav"
import { useDataset } from "@/lib/useDataset"
import { CITIES, AI_VULNERABILITY_SCORES } from "@/lib/data"
import { cn } from "@/lib/utils"
import { LiveTag } from "@/components/ui-primitives"
import {
  BarChart2, BookOpen, Shield, Map, RefreshCw,
  TrendingUp, TrendingDown, AlertTriangle,
} from "lucide-react"
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell,
} from "recharts"

// ── Palette ────────────────────────────────────────────────────
const SE_COLOR   = "#5B7CFF"
const DS_COLOR   = "#22C55E"
const ALL_COLOR  = "#F59E0B"
const SECTOR_COLORS = ["#5B7CFF","#22C55E","#F59E0B","#F43F5E","#7C3AED","#06B6D4","#FB923C","#64748B"]

// ── Tabs ───────────────────────────────────────────────────────
const TABS = [
  { id: "hiring",    label: "Hiring Trends",    icon: BarChart2, short: "Trends"   },
  { id: "skills",    label: "Skills Demand",    icon: BookOpen,  short: "Skills"   },
  { id: "heatmap",   label: "City Heatmap",     icon: Map,       short: "Cities"   },
  { id: "vuln",      label: "AI Vulnerability", icon: Shield,    short: "AI Risk"  },
] as const
type TabId = typeof TABS[number]["id"]

// ── Shared tooltip ─────────────────────────────────────────────
function Tip({ active, payload, label }: {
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
          <span className="font-bold text-[#1F2937]">{p.value.toLocaleString("en-IN")}</span>
        </div>
      ))}
    </div>
  )
}

function Skeleton({ h = "200px" }: { h?: string }) {
  return <div className="rounded-2xl animate-pulse bg-[#f3f4f6]" style={{ height: h }} />
}

function fmtMonth(m: string) {
  if (!m || m.length < 7) return m
  const [y, mo] = m.split("-")
  return new Date(Number(y), Number(mo) - 1, 1)
    .toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
}

const scoreColor = (s: number) =>
  s >= 75 ? "#F43F5E" : s >= 55 ? "#EA580C" : s >= 35 ? "#F59E0B" : "#22C55E"

// ── Stat card ──────────────────────────────────────────────────
function KPI({ label, value, sub, color = "#5B7CFF" }: {
  label: string; value: string | number; sub: string; color?: string
}) {
  return (
    <div className="glass-card rounded-2xl p-4 shadow-card flex flex-col gap-0.5">
      <div className="text-[10px] text-[#6B7280] font-semibold uppercase tracking-wider">{label}</div>
      <div className="text-xl font-extrabold font-mono" style={{ color }}>{value}</div>
      <div className="text-[10px] text-[#9CA3AF]">{sub}</div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// 1. Hiring Trends Tab
// ══════════════════════════════════════════════════════════════
function HiringTrendsTab() {
  const { data, loading, error, refetch } = useDataset()
  const [period, setPeriod] = useState<"3m"|"6m"|"All">("All")

  const all = data?.all
  const se  = data?.software_engineer
  const ds  = data?.data_scientist

  const totalJobs = all?.total_active_jobs ?? 0
  const seTotal   = se?.total_active_jobs  ?? 0
  const dsTotal   = ds?.total_active_jobs  ?? 0
  const aiCount   = all?.ai_tagged_count   ?? 0

  const monthSet = new Set([
    ...(se?.hiring_trends ?? []).map(t => t.month),
    ...(ds?.hiring_trends ?? []).map(t => t.month),
  ])
  const seByMonth: Record<string, number> = {}
  const dsByMonth: Record<string, number> = {}
  for (const t of (se?.hiring_trends ?? [])) seByMonth[t.month] = t.count
  for (const t of (ds?.hiring_trends ?? [])) dsByMonth[t.month] = t.count

  let months = [...monthSet].sort()
  if (period === "3m") months = months.slice(-3)
  if (period === "6m") months = months.slice(-6)

  const chartData = months.map(m => ({
    label:               fmtMonth(m),
    "Software Engineer": seByMonth[m] ?? 0,
    "Data Scientist":    dsByMonth[m] ?? 0,
    "Combined":          (seByMonth[m] ?? 0) + (dsByMonth[m] ?? 0),
  }))

  const titleData = (all?.jobs_by_title ?? []).slice(0, 12).map(t => ({
    name:  t.title.length > 26 ? t.title.slice(0, 26) + "…" : t.title,
    count: t.count,
  }))

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="rounded-2xl border border-[rgba(244,63,94,0.25)] bg-[rgba(244,63,94,0.05)] px-4 py-3 text-xs text-[#F43F5E] flex items-center gap-2">
          Failed to load dataset.
          <button onClick={refetch} className="underline font-semibold flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} h="76px" />)
        ) : (
          <>
            <KPI label="Total Active Jobs"    value={totalJobs.toLocaleString("en-IN")} sub={`${seTotal} SE · ${dsTotal} DS`} color="#5B7CFF" />
            <KPI label="Software Engineer"    value={seTotal.toLocaleString("en-IN")}   sub="naukri_software_engineer.csv"    color="#22C55E" />
            <KPI label="Data Scientist"       value={dsTotal.toLocaleString("en-IN")}   sub="naukri_data_scientist.csv"       color="#06B6D4" />
            <KPI label="AI-Tagged Roles"      value={aiCount.toLocaleString("en-IN")}   sub={`${totalJobs > 0 ? +((aiCount/totalJobs)*100).toFixed(1) : 0}% of postings`} color="#F59E0B" />
          </>
        )}
      </div>

      {/* Period selector */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 p-1 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white shadow-sm">
          {(["3m","6m","All"] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${period === p ? "text-white" : "text-[#6B7280] hover:text-[#1F2937]"}`}
              style={period === p ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}>
              {p}
            </button>
          ))}
        </div>
        <button onClick={refetch} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white text-[#6B7280] text-xs font-semibold shadow-sm hover:text-[#1F2937] transition-all">
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      {/* Line chart — hiring trends */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Hiring Trends — Monthly Volume</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">Job postings per month · SE vs DS · {months.length} months shown</p>
        {loading ? <Skeleton h="280px" /> : chartData.length === 0 ? (
          <div className="h-[280px] flex items-center justify-center text-sm text-[#9CA3AF]">No trend data available.</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,41,55,0.06)" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} width={32} allowDecimals={false} />
              <Tooltip content={<Tip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#6B7280" }} />
              <Line dataKey="Software Engineer" stroke={SE_COLOR}  strokeWidth={2.5} dot={false} />
              <Line dataKey="Data Scientist"    stroke={DS_COLOR}  strokeWidth={2.5} dot={false} />
              <Line dataKey="Combined"          stroke={ALL_COLOR} strokeWidth={2}   dot={false} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bar chart — jobs by title */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Jobs by Job Title</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">Top 12 titles by posting volume</p>
        {loading ? <Skeleton h="280px" /> : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={titleData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={170} tick={{ fontSize: 9, fill: "#6B7280" }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="count" name="Postings" fill="#7C3AED" radius={[0, 4, 4, 0]} maxBarSize={11} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// 2. Skills Demand Tab
// ══════════════════════════════════════════════════════════════
function SkillsDemandTab() {
  const { data, loading, error, refetch } = useDataset()

  const allSkills = data?.all.top_skills ?? []
  const seSkills  = data?.software_engineer.top_skills?.slice(0, 10) ?? []
  const dsSkills  = data?.data_scientist.top_skills?.slice(0, 10)    ?? []
  const top20     = allSkills.slice(0, 20)
  const maxCount  = top20[0]?.count || 1

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="rounded-2xl border border-[rgba(244,63,94,0.25)] bg-[rgba(244,63,94,0.05)] px-4 py-3 text-xs text-[#F43F5E] flex items-center gap-2">
          Failed to load dataset.
          <button onClick={refetch} className="underline font-semibold flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Retry</button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {loading ? Array.from({length:4}).map((_,i)=><Skeleton key={i} h="76px"/>) : (
          <>
            <KPI label="Total Unique Skills"  value={allSkills.length}            sub="Across dataset"                         color="#22C55E" />
            <KPI label="Top Skill"            value={top20[0]?.skill ?? "—"}      sub={`${top20[0]?.count ?? 0} postings`}     color="#5B7CFF" />
            <KPI label="SE Top Skill"         value={seSkills[0]?.skill ?? "—"}   sub="Software Engineer dataset"              color="#06B6D4" />
            <KPI label="DS Top Skill"         value={dsSkills[0]?.skill ?? "—"}   sub="Data Scientist dataset"                 color="#7C3AED" />
          </>
        )}
      </div>

      {/* Skills bar chart */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Most Demanded Skills — All Roles</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">Top 20 skills by job posting count across both datasets</p>
        {loading ? <Skeleton h="320px" /> : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={top20.map(s => ({ name: s.skill.length > 16 ? s.skill.slice(0,16)+"…" : s.skill, count: s.count }))} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10, fill: "#6B7280" }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="count" name="Postings" fill="#22C55E" radius={[0, 4, 4, 0]} maxBarSize={11} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* SE vs DS split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[
          { label: "Software Engineer — Top 10", skills: seSkills, color: "#5B7CFF" },
          { label: "Data Scientist — Top 10",    skills: dsSkills, color: "#7C3AED" },
        ].map(({ label, skills, color }) => (
          <div key={label} className="glass-card rounded-2xl p-5 shadow-card">
            <h3 className="text-sm font-bold text-[#1F2937] mb-4">{label}</h3>
            {loading ? <Skeleton h="180px" /> : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={skills.map(s => ({ name: s.skill.length > 14 ? s.skill.slice(0,14)+"…" : s.skill, count: s.count }))} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
                  <XAxis type="number" tick={{ fontSize:9, fill:"#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" width={90} tick={{ fontSize:9, fill:"#6B7280" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="count" name="Jobs" fill={color} radius={[0,3,3,0]} maxBarSize={10} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        ))}
      </div>

      {/* Skill cards grid */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-4">Skill Demand Cards</h3>
        {loading ? <Skeleton h="100px" /> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {top20.map((skill, i) => (
              <div key={skill.skill} className="rounded-2xl p-3.5 border border-[rgba(31,41,55,0.08)] bg-white hover:border-[#5B7CFF]/30 transition-all">
                <div className="flex items-start justify-between mb-2 gap-1">
                  <span className="text-[11px] font-bold text-[#1F2937] leading-snug">{skill.skill}</span>
                  <span className="text-[9px] font-extrabold text-[#9CA3AF] shrink-0">#{i+1}</span>
                </div>
                <div className="prog-bar">
                  <div className="prog-fill" style={{ width: `${(skill.count / maxCount) * 100}%`, background: "#5B7CFF" }} />
                </div>
                <div className="flex justify-between mt-1.5">
                  <span className="text-[9px] text-[#9CA3AF]">postings</span>
                  <span className="text-[9px] font-extrabold text-[#374151]">{skill.count}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// 3. City Heatmap Tab
// ══════════════════════════════════════════════════════════════
function CityHeatmapTab() {
  const { data, loading, error, refetch } = useDataset()
  const [tierFilter, setTierFilter] = useState("All")

  const rawCityData = data?.all.jobs_by_city ?? []
  const totalJobs   = data?.all.total_active_jobs ?? 1

  // Merge CSV counts with city master data
  const citiesWithData = CITIES
    .map(c => {
      const csvCount = rawCityData.find(r => r.city === c.city)?.count ?? 0
      return { ...c, csvCount }
    })
    .filter(c => tierFilter === "All" || `Tier ${c.tier}` === tierFilter)
    .sort((a, b) => b.csvCount - a.csvCount)

  const maxCount = citiesWithData[0]?.csvCount || 1

  // Bar chart data (top 10)
  const barData = citiesWithData.slice(0, 10).map(c => ({
    city:  c.city,
    count: c.csvCount,
    tier:  c.tier,
  }))

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="rounded-2xl border border-[rgba(244,63,94,0.25)] bg-[rgba(244,63,94,0.05)] px-4 py-3 text-xs text-[#F43F5E] flex items-center gap-2">
          Failed to load dataset.
          <button onClick={refetch} className="underline font-semibold flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Retry</button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {loading ? Array.from({length:4}).map((_,i)=><Skeleton key={i} h="76px"/>) : (
          <>
            <KPI label="Cities in Dataset" value={rawCityData.length}                                              sub="Unique cities detected"       color="#5B7CFF" />
            <KPI label="Top City"          value={citiesWithData[0]?.city ?? "—"}                                  sub={`${citiesWithData[0]?.csvCount ?? 0} postings`} color="#22C55E" />
            <KPI label="Tier 1 Cities"     value={CITIES.filter(c=>c.tier===1).length}                             sub="Metro hubs"                    color="#F59E0B" />
            <KPI label="Tier 2 + 3"        value={CITIES.filter(c=>c.tier>1).length}                              sub="Emerging markets"              color="#7C3AED" />
          </>
        )}
      </div>

      {/* Tier filter */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 p-1 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white shadow-sm">
          {["All","Tier 1","Tier 2","Tier 3"].map(t => (
            <button key={t} onClick={() => setTierFilter(t)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${tierFilter===t ? "bg-[#5B7CFF]/10 text-[#5B7CFF]" : "text-[#6B7280] hover:text-[#1F2937]"}`}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={refetch} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white text-[#6B7280] text-xs font-semibold shadow-sm hover:text-[#1F2937] transition-all">
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      {/* Horizontal bar chart */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">Jobs by City — Top 10</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">Colour = tier: <span style={{color:"#5B7CFF"}}>Tier 1</span> · <span style={{color:"#F59E0B"}}>Tier 2</span> · <span style={{color:"#22C55E"}}>Tier 3</span></p>
        {loading ? <Skeleton h="240px" /> : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="city" width={90} tick={{ fontSize: 10, fill: "#6B7280" }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="count" name="Jobs" radius={[0, 3, 3, 0]} maxBarSize={11}>
                {barData.map((c, i) => (
                  <Cell key={i} fill={c.tier === 1 ? "#5B7CFF" : c.tier === 2 ? "#F59E0B" : "#22C55E"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Heatmap grid — all cities with intensity */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-[#1F2937] mb-0.5">City Hiring Heatmap</h3>
        <p className="text-[11px] text-[#6B7280] mb-4">Intensity = posting volume share · border colour = AI vulnerability</p>
        {loading ? <Skeleton h="300px" /> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {citiesWithData.map(city => {
              const pct      = city.csvCount > 0 ? +((city.csvCount / totalJobs) * 100).toFixed(1) : 0
              const heat     = Math.min(1, city.csvCount / maxCount)
              const vuln     = city.ai_vulnerability
              const vColor   = scoreColor(vuln)
              // Cell background: blue channel intensity from job count
              const bg       = `rgba(91,124,255,${(heat * 0.22 + 0.04).toFixed(2)})`
              return (
                <div
                  key={city.city}
                  className="rounded-xl p-3 border transition-all hover:-translate-y-0.5 hover:shadow-md"
                  style={{ background: bg, borderColor: `${vColor}35` }}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <span className="text-xs font-bold text-[#1F2937] leading-tight">{city.city}</span>
                    <span className="text-[9px] font-extrabold px-1 py-0.5 rounded" style={{ color: vColor, background: `${vColor}18` }}>
                      T{city.tier}
                    </span>
                  </div>
                  <div className="text-[11px] font-extrabold font-mono" style={{ color: "#5B7CFF" }}>
                    {city.csvCount > 0 ? city.csvCount : "—"}
                  </div>
                  <div className="text-[9px] text-[#9CA3AF]">{pct}% of total</div>
                  <div className="prog-bar mt-1.5">
                    <div className="prog-fill" style={{ width: `${heat * 100}%`, background: "#5B7CFF" }} />
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-[9px] text-[#9CA3AF]">AI risk</span>
                    <span className="text-[9px] font-extrabold font-mono" style={{ color: vColor }}>{vuln}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* City table */}
      <div className="glass-card rounded-2xl p-5 shadow-card overflow-x-auto">
        <h3 className="text-sm font-bold text-[#1F2937] mb-4">City Intelligence Matrix</h3>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[rgba(31,41,55,0.08)]">
              {["City","Tier","Jobs (CSV)","Share","Growth","AI Vulnerability","Top Sector"].map(h => (
                <th key={h} className="text-left py-2 px-2 text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider whitespace-nowrap first:pl-0">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {citiesWithData.map(city => {
              const pct    = totalJobs > 0 ? +((city.csvCount / totalJobs) * 100).toFixed(1) : 0
              const vColor = scoreColor(city.ai_vulnerability)
              return (
                <tr key={city.city} className="border-b border-[rgba(31,41,55,0.05)] hover:bg-[#5B7CFF]/[0.02] transition-colors">
                  <td className="py-2 px-2 pl-0 font-semibold text-[#1F2937] whitespace-nowrap">{city.city}</td>
                  <td className="py-2 px-2">
                    <span className={cn("chip text-[9px]",
                      city.tier===1 ? "border-[#5B7CFF]/30 text-[#5B7CFF] bg-[#5B7CFF]/[0.08]" :
                      city.tier===2 ? "border-[#F59E0B]/30 text-[#F59E0B] bg-[#F59E0B]/[0.08]" :
                                      "border-[#22C55E]/30 text-[#22C55E] bg-[#22C55E]/[0.08]"
                    )}>T{city.tier}</span>
                  </td>
                  <td className="py-2 px-2 font-mono">
                    {city.csvCount > 0
                      ? <span className="font-extrabold text-[#5B7CFF]">{city.csvCount}</span>
                      : <span className="text-[#9CA3AF]">—</span>}
                  </td>
                  <td className="py-2 px-2 font-mono text-[#6B7280]">{pct}%</td>
                  <td className="py-2 px-2">
                    <span className={cn("flex items-center gap-1 font-mono", city.growth_pct >= 0 ? "text-[#22C55E]" : "text-[#F43F5E]")}>
                      {city.growth_pct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {city.growth_pct > 0 ? "+" : ""}{city.growth_pct}%
                    </span>
                  </td>
                  <td className="py-2 px-2">
                    <span className="font-extrabold font-mono" style={{ color: vColor }}>{city.ai_vulnerability}</span>
                  </td>
                  <td className="py-2 px-2 text-[#6B7280] truncate max-w-[120px]">{city.top_sectors[0]}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// 4. AI Vulnerability Tab
// ══════════════════════════════════════════════════════════════
function AIVulnerabilityTab() {
  const { data, loading, error, refetch } = useDataset()
  const [sortBy, setSortBy] = useState<"score"|"decline">("score")

  const totalJobs     = data?.all.total_active_jobs ?? 0
  const aiTaggedCount = data?.all.ai_tagged_count   ?? 0
  const avgMentions   = data?.all.avg_ai_mentions   ?? 0
  const earlyWarnings = data?.early_warnings ?? []

  const sorted = [...AI_VULNERABILITY_SCORES].sort((a, b) =>
    sortBy === "score" ? b.score - a.score : b.hiring_decline_pct - a.hiring_decline_pct
  )

  const barData = sorted.slice(0, 8).map(s => ({
    name:          s.role.length > 22 ? s.role.slice(0, 22) + "…" : s.role,
    "Automation":  s.automation_potential,
    "Decline":     Math.abs(s.hiring_decline_pct),
    "AI Mentions": s.ai_mention_pct,
    "Replacement": s.replacement_ratio,
  }))

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="rounded-2xl border border-[rgba(244,63,94,0.25)] bg-[rgba(244,63,94,0.05)] px-4 py-3 text-xs text-[#F43F5E] flex items-center gap-2">
          Failed to load dataset.
          <button onClick={refetch} className="underline font-semibold flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Retry</button>
        </div>
      )}

      {/* Dataset signal */}
      {!loading && !error && totalJobs > 0 && (
        <div className="rounded-2xl border border-[rgba(91,124,255,0.18)] bg-[rgba(91,124,255,0.04)] px-4 py-3 text-xs text-[#5B7CFF] flex items-center gap-2">
          <span className="live-dot" />
          Dataset: <strong>{totalJobs.toLocaleString("en-IN")}</strong> jobs · <strong>{aiTaggedCount}</strong> AI-intensive roles ({totalJobs > 0 ? +((aiTaggedCount/totalJobs)*100).toFixed(1) : 0}%) · avg mentions: <strong>{avgMentions}</strong>
          <button onClick={refetch} className="ml-auto"><RefreshCw className="w-3 h-3" /></button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPI label="Critical Risk Roles" value={AI_VULNERABILITY_SCORES.filter(s=>s.level==="Critical").length} sub="Need urgent reskilling" color="#F43F5E" />
        <KPI label="High Risk Roles"     value={AI_VULNERABILITY_SCORES.filter(s=>s.level==="High").length}     sub="Monitor closely"       color="#EA580C" />
        <KPI label="AI-Intensive Jobs"   value={loading ? "…" : aiTaggedCount.toLocaleString("en-IN")}          sub="From CSV dataset"      color="#F59E0B" />
        <KPI label="Safe Growth Roles"   value={AI_VULNERABILITY_SCORES.filter(s=>s.level==="Low").length}      sub="Actively hiring"        color="#22C55E" />
      </div>

      {/* Early warnings */}
      <div className="glass-card rounded-2xl p-5 shadow-card border border-[rgba(244,63,94,0.12)]">
        <div className="flex items-center gap-2 mb-4">
          <span className="live-dot" />
          <h3 className="text-sm font-bold text-[#1F2937]">Early Warning Alerts</h3>
          <span className="ml-auto text-[10px] font-bold text-[#9CA3AF]">
            {loading ? "…" : `${earlyWarnings.length} alert${earlyWarnings.length !== 1 ? "s" : ""} · dataset-driven`}
          </span>
        </div>
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[0,1,2].map(i=><div key={i} className="rounded-2xl h-[100px] animate-pulse bg-[#f3f4f6]" />)}
          </div>
        )}
        {!loading && earlyWarnings.length === 0 && (
          <div className="flex items-center gap-3 py-6 justify-center">
            <Shield className="w-5 h-5 text-[#22C55E]" />
            <span className="text-sm text-[#6B7280]">No significant hiring declines detected.</span>
          </div>
        )}
        {!loading && earlyWarnings.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {earlyWarnings.slice(0, 3).map((w, i) => {
              const crit     = w.severity === "critical"
              const fill     = crit ? "#F43F5E" : "#EA580C"
              return (
                <div key={i} className="rounded-2xl p-3.5 border"
                  style={{ borderColor: crit ? "rgba(244,63,94,0.20)" : "rgba(234,88,12,0.18)", background: crit ? "rgba(244,63,94,0.04)" : "rgba(234,88,12,0.04)" }}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[#1F2937] truncate pr-2">{w.role}</span>
                    <span className="chip font-bold text-[9px]" style={{ color: fill, borderColor: `${fill}40`, background: `${fill}10` }}>
                      {crit ? "Critical" : "High"}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6B7280] mb-2">{w.city}</div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-extrabold font-mono" style={{ color: fill }}>{w.trend_change}%</span>
                    <span className="text-[#9CA3AF]">trend change</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-[11px] text-[#6B7280]">
                    <AlertTriangle className="w-3 h-3 text-[#F59E0B]" />
                    <span>{w.recent_jobs} recent vs {w.previous_jobs} previous</span>
                  </div>
                  <div className="prog-bar mt-2">
                    <div className="prog-fill" style={{ width: `${Math.min(100, Math.abs(w.trend_change)*2)}%`, background: fill }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Risk factor bar chart */}
      <div className="glass-card rounded-2xl p-5 shadow-card">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <div>
            <h3 className="text-sm font-bold text-[#1F2937]">AI Vulnerability Index — Risk Breakdown</h3>
            <p className="text-[11px] text-[#6B7280]">Top 8 roles by vulnerability score</p>
          </div>
          <div className="flex items-center gap-0.5 p-1 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white shadow-sm">
            {(["score","decline"] as const).map(s => (
              <button key={s} onClick={() => setSortBy(s)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${sortBy===s ? "text-white" : "text-[#6B7280] hover:text-[#1F2937]"}`}
                style={sortBy===s ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}>
                {s === "score" ? "By Score" : "By Decline"}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={barData} layout="vertical" margin={{ left: 4, right: 16, top: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
            <XAxis type="number" tick={{ fontSize: 10, fill: "#9CA3AF" }} domain={[0, 100]} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 9, fill: "#6B7280" }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Bar dataKey="Automation"  fill="#7C3AED" stackId="a" maxBarSize={13} />
            <Bar dataKey="Decline"     fill="#F43F5E" stackId="a" maxBarSize={13} />
            <Bar dataKey="AI Mentions" fill="#F59E0B" stackId="a" maxBarSize={13} />
            <Bar dataKey="Replacement" fill="#06B6D4" stackId="a" radius={[0,4,4,0]} maxBarSize={13} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap gap-4 mt-2">
          {[["#7C3AED","Automation"],["#F43F5E","Hiring Decline"],["#F59E0B","AI Mentions"],["#06B6D4","Replacement"]].map(([c,l]) => (
            <div key={l} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm" style={{ background: c }} />
              <span className="text-[10px] text-[#6B7280]">{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Full vulnerability table */}
      <div className="glass-card rounded-2xl p-5 shadow-card overflow-x-auto">
        <h3 className="text-sm font-bold text-[#1F2937] mb-4">All Role Vulnerability Scores</h3>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[rgba(31,41,55,0.08)]">
              {["#","Role","City","Sector","Score","Level","Automation","Decline"].map(h => (
                <th key={h} className="text-left py-2 px-2 text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider whitespace-nowrap first:pl-0">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((s, i) => {
              const color = scoreColor(s.score)
              return (
                <tr key={s.role+s.city} className="border-b border-[rgba(31,41,55,0.05)] hover:bg-[#5B7CFF]/[0.02] transition-colors">
                  <td className="py-2 px-2 pl-0 font-mono text-[#9CA3AF]">{i+1}</td>
                  <td className="py-2 px-2 font-semibold text-[#1F2937]">{s.role}</td>
                  <td className="py-2 px-2 text-[#6B7280]">{s.city}</td>
                  <td className="py-2 px-2 text-[#6B7280] whitespace-nowrap">{s.sector}</td>
                  <td className="py-2 px-2 font-extrabold font-mono" style={{ color }}>{s.score}</td>
                  <td className="py-2 px-2">
                    <span className="chip font-bold text-[9px]" style={{ color, borderColor:`${color}40`, background:`${color}10` }}>{s.level}</span>
                  </td>
                  <td className="py-2 px-2 font-mono text-[#6B7280]">{s.automation_potential}%</td>
                  <td className="py-2 px-2 font-mono" style={{ color: "#F43F5E" }}>{s.hiring_decline_pct}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// Root page
// ══════════════════════════════════════════════════════════════
export default function Layer1Dashboard() {
  const [tab, setTab] = useState<TabId>("hiring")
  const { data, loading } = useDataset()

  const totalJobs = data?.all.total_active_jobs ?? 0
  const cityCount = data?.all.jobs_by_city.length ?? 0
  const subtitle  = loading
    ? "Loading dataset…"
    : `${totalJobs.toLocaleString("en-IN")} jobs · ${cityCount} cities · live CSV`

  return (
    <>
      <Nav />
      <main className="min-h-screen pt-14 bg-background">
        {/* Sticky page header + tab strip */}
        <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-14 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between py-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BarChart2 className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h1 className="text-sm font-semibold text-foreground">Layer 1 – Job Market Dashboard</h1>
                  <p className="text-[11px] text-muted-foreground">{subtitle}</p>
                </div>
              </div>
              <LiveTag />
            </div>

            {/* Tab strip */}
            <div className="flex items-center gap-1 -mb-px overflow-x-auto">
              {TABS.map(({ id, label, icon: Icon, short }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap shrink-0",
                    tab === id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden">{short}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {tab === "hiring"  && <HiringTrendsTab />}
          {tab === "skills"  && <SkillsDemandTab />}
          {tab === "heatmap" && <CityHeatmapTab />}
          {tab === "vuln"    && <AIVulnerabilityTab />}
        </div>
      </main>
    </>
  )
}
