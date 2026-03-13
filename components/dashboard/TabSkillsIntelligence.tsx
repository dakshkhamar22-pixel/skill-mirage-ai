"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, BookOpen, AlertTriangle, RefreshCw } from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from "recharts"
import { SKILL_GAP_DATA } from "@/lib/data"
import { useDataset } from "@/lib/useDataset"

// ── Tooltip ────────────────────────────────────────────────────
function LightTooltip({
  active, payload, label,
}: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[rgba(31,41,55,0.10)] rounded-xl p-3 shadow-[0_4px_24px_rgba(91,124,255,0.12)] text-[11px]">
      <p className="font-bold text-[#1F2937] mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
          <span className="text-[#6B7280]">{p.name}:</span>
          <span className="font-bold text-[#1F2937]">
            {typeof p.value === "number" ? (p.value > 100 ? p.value.toLocaleString() : `${p.value}`) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────
export default function TabSkillsIntelligence() {
  const [activeTab, setActiveTab] = useState<"rising" | "gap" | "ai">("rising")
  const { data, loading, error, refetch } = useDataset()

  // ── Build skill lists from CSV dataset ──────────────────────
  // Top skills by count (from all jobs combined)
  const allTopSkills = data?.all.top_skills ?? []
  const seTopSkills  = data?.software_engineer.top_skills ?? []
  const dsTopSkills  = data?.data_scientist.top_skills    ?? []

  // For "rising": use combined top 20 as the current demand signal
  const top20Rising = allTopSkills.slice(0, 20)

  // "AI-tagged" skills: skills extracted from AI-tagged job records
  const aiTaggedJobsList = data?.all.ai_tagged_jobs ?? []
  const aiSkillMap: Record<string, number> = {}
  for (const j of aiTaggedJobsList) for (const s of (j.skills ?? [])) aiSkillMap[s] = (aiSkillMap[s] ?? 0) + 1
  const topAISkills = Object.entries(aiSkillMap)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20)

  // Summary KPIs
  const fastestRising    = top20Rising[0]?.skill        ?? "—"
  const aiRoleCount      = data?.all.ai_tagged_count    ?? 0
  const totalJobs        = data?.all.total_active_jobs  ?? 0
  const aiPct            = totalJobs > 0 ? +((aiRoleCount / totalJobs) * 100).toFixed(1) : 0
  const uniqueSkillCount = new Set(allTopSkills.map(s => s.skill)).size

  // Skill gap radar from static SKILL_GAP_DATA but annotated with real skill counts
  const gapRadarData = SKILL_GAP_DATA.slice(0, 8).map(d => {
    const csvDemand = allTopSkills.find(s =>
      s.skill.toLowerCase().includes(d.skill.toLowerCase().split(" ")[0].toLowerCase())
    )?.count ?? 0
    return {
      subject:        d.skill.split(" ")[0],
      "Market Demand": d.market_demand,
      "PMKVY Supply":  d.pmkvy_supply,
      "SWAYAM":        d.swayam,
      "NPTEL":         d.nptel,
      "CSV Count":     csvDemand,
    }
  })

  return (
    <div className="space-y-5">

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-[rgba(244,63,94,0.25)] bg-[rgba(244,63,94,0.05)] px-4 py-3 text-xs text-[#F43F5E] flex items-center gap-2">
          Failed to load dataset.
          <button onClick={refetch} className="flex items-center gap-1 underline">
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label:  "Most In-Demand Skill",
            value:  fastestRising,
            delta:  `${top20Rising[0]?.count ?? 0} jobs`,
            color:  "#22C55E", up: true,
          },
          {
            label:  "Total Unique Skills",
            value:  String(uniqueSkillCount),
            delta:  "Across dataset",
            color:  "#5B7CFF", up: true,
          },
          {
            label:  "AI-Intensive Roles",
            value:  String(aiRoleCount),
            delta:  `${aiPct}% of postings`,
            color:  "#F59E0B", up: true,
          },
          {
            label:  "Govt Courses Available",
            value:  "42",
            delta:  "NPTEL + SWAYAM + PMKVY",
            color:  "#7C3AED", up: true,
          },
        ].map(item => (
          <div key={item.label} className="glass-card rounded-2xl p-4 shadow-card">
            <div className="text-[10px] text-[#9CA3AF] font-semibold uppercase tracking-wider mb-1">{item.label}</div>
            <div className="text-base font-extrabold mb-1" style={{ color: item.color }}>{item.value}</div>
            <div className="flex items-center gap-1 text-[11px] font-bold" style={{ color: item.up ? "#22C55E" : "#F43F5E" }}>
              {item.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {item.delta}
            </div>
          </div>
        ))}
      </div>

      {/* Sub-tab pills */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 p-1 rounded-2xl border border-[rgba(31,41,55,0.08)] bg-white shadow-sm">
          {([
            { id: "rising" as const, label: "Top Skills",        icon: TrendingUp    },
            { id: "gap"    as const, label: "Skill Gap Map",     icon: AlertTriangle },
            { id: "ai"     as const, label: "AI-Role Skills",    icon: BookOpen      },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === id ? "text-white shadow-sm" : "text-[#6B7280] hover:text-[#1F2937]"
              }`}
              style={activeTab === id ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[rgba(31,41,55,0.10)] bg-white text-[#6B7280] hover:text-[#1F2937] text-xs font-semibold shadow-sm transition-all"
        >
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      {/* ── Top Skills (CSV-driven) ─────────────────────────── */}
      {activeTab === "rising" && (
        <div className="space-y-4">
          {/* Combined bar chart */}
          <div className="glass-card rounded-2xl p-5 shadow-card">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={15} style={{ color: "#22C55E" }} />
              <h3 className="text-sm font-bold text-[#1F2937]">Top 20 Skills — Posting Count (All Roles)</h3>
            </div>
            <p className="text-[11px] text-[#6B7280] mb-4">Computed from naukri_software_engineer + naukri_data_scientist</p>
            {loading ? (
              <div className="h-[340px] animate-pulse rounded-xl bg-[#f3f4f6]" />
            ) : (
              <ResponsiveContainer width="100%" height={340}>
                <BarChart
                  data={top20Rising.map(s => ({
                    name:  s.skill.length > 18 ? s.skill.slice(0, 18) + "…" : s.skill,
                    count: s.count,
                  }))}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 10, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<LightTooltip />} />
                  <Bar dataKey="count" name="Postings" fill="#22C55E" radius={[0, 4, 4, 0]} maxBarSize={11} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* SE vs DS side by side top 10 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { label: "Software Engineer — Top 10 Skills", skills: seTopSkills.slice(0, 10), color: "#5B7CFF" },
              { label: "Data Scientist — Top 10 Skills",    skills: dsTopSkills.slice(0, 10), color: "#7C3AED" },
            ].map(({ label, skills, color }) => (
              <div key={label} className="glass-card rounded-2xl p-5 shadow-card">
                <h3 className="text-sm font-bold text-[#1F2937] mb-4">{label}</h3>
                {loading ? (
                  <div className="h-[200px] animate-pulse rounded-xl bg-[#f3f4f6]" />
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={skills.map(s => ({ name: s.skill.length > 14 ? s.skill.slice(0,14)+"…" : s.skill, count: s.count }))} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
                      <XAxis type="number" tick={{ fontSize:9, fill:"#9CA3AF" }} axisLine={false} tickLine={false} />
                      <YAxis dataKey="name" type="category" width={90} tick={{ fontSize:9, fill:"#6B7280" }} axisLine={false} tickLine={false} />
                      <Tooltip content={<LightTooltip />} />
                      <Bar dataKey="count" name="Jobs" fill={color} radius={[0,3,3,0]} maxBarSize={10} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            ))}
          </div>

          {/* Skill cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {top20Rising.map((skill, i) => {
              const max = top20Rising[0]?.count || 1
              return (
                <div
                  key={skill.skill}
                  className="glass-card rounded-2xl p-4 shadow-card hover:shadow-hover transition-all"
                  style={{ borderColor: i < 5 ? "rgba(34,197,94,0.20)" : undefined }}
                >
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <span className="text-xs font-bold text-[#1F2937] leading-snug">{skill.skill}</span>
                    <span className="chip shrink-0" style={{ color:"#16A34A", borderColor:"rgba(34,197,94,0.30)", background:"rgba(34,197,94,0.09)" }}>
                      #{i+1}
                    </span>
                  </div>
                  <div className="prog-bar">
                    <div className="prog-fill" style={{ width:`${(skill.count/max)*100}%`, background:"#22C55E" }} />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[10px] text-[#9CA3AF]">Postings</span>
                    <span className="text-[10px] font-bold text-[#374151]">{skill.count}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Skill Gap (static market data + CSV annotation) ─── */}
      {activeTab === "gap" && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5 shadow-card">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={15} style={{ color: "#5B7CFF" }} />
              <h3 className="text-sm font-bold text-[#1F2937]">Market Demand vs Government Course Supply</h3>
            </div>
            <p className="text-[11px] text-[#6B7280] mb-5">
              Market alignment (0–100) · PMKVY / SWAYAM / NPTEL coverage vs industry demand.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={gapRadarData}>
                  <PolarGrid stroke="rgba(31,41,55,0.08)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#6B7280" }} />
                  <Radar name="Market Demand" dataKey="Market Demand" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.12} strokeWidth={2} />
                  <Radar name="PMKVY Supply"  dataKey="PMKVY Supply"  stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.12} strokeWidth={2} />
                  <Radar name="SWAYAM"        dataKey="SWAYAM"        stroke="#5B7CFF" fill="#5B7CFF" fillOpacity={0.08} strokeWidth={2} />
                  <Radar name="NPTEL"         dataKey="NPTEL"         stroke="#22C55E" fill="#22C55E" fillOpacity={0.08} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>

              <div className="space-y-3 overflow-y-auto max-h-80 pr-1">
                {SKILL_GAP_DATA.map(d => {
                  const gap = d.market_demand - Math.max(d.pmkvy_supply, d.swayam, d.nptel)
                  const gapColor = gap > 40 ? "#F43F5E" : gap > 20 ? "#F59E0B" : "#22C55E"
                  const csvCount = allTopSkills.find(s =>
                    s.skill.toLowerCase().includes(d.skill.toLowerCase().split(" ")[0].toLowerCase())
                  )?.count
                  return (
                    <div key={d.skill}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-[#374151]">{d.skill}</span>
                        <div className="flex items-center gap-2">
                          {csvCount !== undefined && (
                            <span className="text-[10px] font-bold text-[#5B7CFF]">{csvCount} in dataset</span>
                          )}
                          <span className="text-xs font-extrabold" style={{ color: gapColor }}>
                            {gap > 0 ? `Gap: ${gap}%` : "Covered"}
                          </span>
                        </div>
                      </div>
                      <div className="prog-bar">
                        <div className="prog-fill" style={{ width:`${d.market_demand}%`, background:"#F43F5E", opacity:0.45 }} />
                      </div>
                      <div className="prog-bar mt-0.5">
                        <div className="prog-fill" style={{ width:`${Math.max(d.pmkvy_supply,d.swayam,d.nptel)}%`, background:"#22C55E" }} />
                      </div>
                      <div className="flex gap-3 mt-1">
                        <span className="text-[9px] font-semibold" style={{ color:"#F43F5E" }}>Market: {d.market_demand}%</span>
                        <span className="text-[9px] font-semibold" style={{ color:"#22C55E" }}>Best Supply: {Math.max(d.pmkvy_supply,d.swayam,d.nptel)}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-5 mt-4 pt-4 border-t border-[rgba(31,41,55,0.06)]">
              {[["#F43F5E","Market Demand"],["#F59E0B","PMKVY Supply"],["#5B7CFF","SWAYAM"],["#22C55E","NPTEL"]].map(([c,l])=>(
                <div key={l} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background:c }} />
                  <span className="text-[11px] text-[#6B7280]">{l}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { platform:"PMKVY",  courses:18, color:"#F59E0B", desc:"Govt vocational training – industry-linked courses" },
              { platform:"SWAYAM", courses:12, color:"#5B7CFF", desc:"UGC/AICTE certified MOOCs – 4 week minimum" },
              { platform:"NPTEL",  courses:12, color:"#22C55E", desc:"IIT/IISc technical courses with certification" },
            ].map(p=>(
              <div key={p.platform} className="glass-card rounded-2xl p-4 shadow-card" style={{ borderColor:`${p.color}20` }}>
                <div className="text-base font-extrabold mb-1" style={{ color:p.color }}>{p.platform}</div>
                <div className="text-[11px] text-[#6B7280] mb-3 leading-relaxed">{p.desc}</div>
                <div className="text-2xl font-extrabold text-[#1F2937]">{p.courses}
                  <span className="text-xs text-[#9CA3AF] font-normal ml-1">courses</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── AI-Role Skills ─────────────────────────────────── */}
      {activeTab === "ai" && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5 shadow-card">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={15} style={{ color: "#F59E0B" }} />
              <h3 className="text-sm font-bold text-[#1F2937]">Skills in AI-Tagged Roles</h3>
            </div>
            <p className="text-[11px] text-[#6B7280] mb-4">
              Skills from jobs with 5+ AI tool mentions ({aiRoleCount} roles · {aiPct}% of dataset)
            </p>
            {loading ? (
              <div className="h-[340px] animate-pulse rounded-xl bg-[#f3f4f6]" />
            ) : topAISkills.length === 0 ? (
              <div className="text-sm text-[#9CA3AF] text-center py-12">No AI-tagged roles found in dataset.</div>
            ) : (
              <ResponsiveContainer width="100%" height={340}>
                <BarChart
                  data={topAISkills.map(s => ({
                    name:  s.skill.length > 18 ? s.skill.slice(0,18)+"…" : s.skill,
                    count: s.count,
                  }))}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(31,41,55,0.06)" />
                  <XAxis type="number" tick={{ fontSize:10, fill:"#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" width={130} tick={{ fontSize:10, fill:"#6B7280" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<LightTooltip />} />
                  <Bar dataKey="count" name="AI-Role Jobs" fill="#F59E0B" radius={[0,4,4,0]} maxBarSize={11} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* AI role cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {aiTaggedJobsList.slice(0, 12).map(job => (
              <div key={job.id} className="glass-card rounded-2xl p-4 shadow-card">
                <div className="flex items-start justify-between mb-1 gap-2">
                  <span className="text-xs font-bold text-[#1F2937] leading-snug">{job.job_title}</span>
                  <span className="chip shrink-0 font-bold" style={{ color:"#F59E0B", borderColor:"rgba(245,158,11,0.30)", background:"rgba(245,158,11,0.09)" }}>
                    AI×{job.ai_tool_mentions}
                  </span>
                </div>
                <div className="text-[10px] text-[#6B7280]">{job.company}</div>
                <div className="text-[10px] text-[#9CA3AF]">{job.city} · {job.sector}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
