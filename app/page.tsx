"use client"
import Nav from "@/components/nav"
import Link from "next/link"
import { useState, useEffect } from "react"
import {
  ArrowRight, BarChart2, BookOpen, Building2,
  Shield, TrendingUp, Users, Zap, MessageSquare,
  Globe, CheckCircle2, ChevronRight, AlertTriangle, Clock, Navigation
} from "lucide-react"
import {
  RISING_SKILLS,
  AI_VULNERABILITY_SCORES, CITIES,
} from "@/lib/data"
import { useDataset } from "@/lib/useDataset"

const RISK_COLOR: Record<string, string> = {
  Critical: "#F43F5E", High: "#F59E0B", Medium: "#06B6D4", Low: "#22C55E",
}
const RISK_BG: Record<string, string> = {
  Critical:"rgba(244,63,94,0.10)", High:"rgba(245,158,11,0.10)",
  Medium:"rgba(6,182,212,0.10)", Low:"rgba(34,197,94,0.10)",
}

function Counter({ to, suffix="" }: { to:number; suffix?:string }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let f=0; const id=setInterval(()=>{ f++; setV(Math.round(to*f/48)); if(f>=48) clearInterval(id) },16)
    return ()=>clearInterval(id)
  },[to])
  return <>{v.toLocaleString("en-IN")}{suffix}</>
}

export default function HomePage() {
  const topCities = [...CITIES].sort((a,b)=>b.job_count-a.job_count).slice(0,6)

  // Live counts + early warnings from the CSV dataset via /api/dataset
  const { data: ds, loading: dsLoading } = useDataset()
  const liveTotal    = ds?.all.total_active_jobs ?? 0
  const liveCities   = ds?.all.jobs_by_city.length ?? 0
  const liveSkills   = ds?.all.top_skills.length ?? 0
  const liveAI       = ds?.all.ai_tagged_count ?? 0
  const liveWarnings = ds?.early_warnings ?? []
  const topWarning   = liveWarnings[0] ?? null



  return (
    <div className="app-bg min-h-screen">
      <Nav />
      <main className="pt-[60px]">

        {/* ── Early Warning banner — fully dynamic from CSV dataset ── */}
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8">
          {!dsLoading && topWarning ? (
            <div className="warning-banner flex items-center gap-3 px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-[#F43F5E] shrink-0" />
              <span className="text-xs font-bold text-[#F43F5E] shrink-0">Early Warning:</span>
              <span className="text-xs text-[#6B7280] truncate">
                {topWarning.role} hiring in {topWarning.city} fell{" "}
                <strong className="text-[#F43F5E]">{Math.abs(topWarning.trend_change)}%</strong>
                {liveWarnings.length > 1 && (
                  <span className="ml-1 text-[#9CA3AF]">+{liveWarnings.length - 1} more alerts</span>
                )}
              </span>
              <Link href="/dashboard" className="ml-auto text-[11px] font-bold text-[#F43F5E] hover:underline shrink-0">
                View All Alerts →
              </Link>
            </div>
          ) : !dsLoading && liveWarnings.length === 0 ? (
            <div className="warning-banner flex items-center gap-3 px-4 py-3">
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span className="text-xs text-[#6B7280]">No significant hiring declines detected.</span>
            </div>
          ) : null}
        </div>

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-14">
          <div className="flex flex-col lg:flex-row items-center gap-10">

            {/* Headline */}
            <div className="flex-1 text-center lg:text-left slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold mb-5 border border-[rgba(91,124,255,0.22)]"
                style={{ background: "rgba(91,124,255,0.08)", color: "#5B7CFF" }}>
                <span className="live-dot" />
                India&apos;s Open Workforce Intelligence System
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1F2937] leading-[1.1] mb-4 text-balance">
                From market signals to{" "}
                <span className="gradient-text">reskilling paths</span>
                {" "}— in real time
              </h1>
              <p className="text-[15px] text-[#6B7280] leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0">
                Live job signals from Naukri &amp; LinkedIn across 20+ Indian cities. Get your AI risk score and a
                personalised week-by-week learning plan — no CV needed.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-5">
                <Link href="/assess"
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-white font-bold text-sm transition-all duration-200 hover:-translate-y-0.5"
                  style={{ background:"linear-gradient(135deg,#5B7CFF,#7C3AED)", boxShadow:"0 4px 20px rgba(91,124,255,0.35)" }}>
                  <Shield className="w-4 h-4" />
                  Analyze My Job Risk
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/career-gps"
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white border border-[rgba(31,41,55,0.10)] text-[#374151] font-semibold text-sm hover:border-[#5B7CFF]/40 hover:-translate-y-0.5 transition-all shadow-sm">
                  <Navigation className="w-4 h-4 text-[#5B7CFF]" />
                  Career GPS
                </Link>
              </div>
              <p className="text-[11px] text-[#9CA3AF] italic">No CV needed. Just tell us what you do.</p>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-3 shrink-0 w-full max-w-xs fade-in">
              {[
                { label:"Live Job Postings",  value: liveTotal,  suffix:"+", color:"#5B7CFF", icon:BarChart2 },
                { label:"Cities Tracked",     value: liveCities, suffix:"",  color:"#7C3AED", icon:Globe },
                { label:"Skills Indexed",     value: liveSkills, suffix:"+", color:"#22C55E", icon:TrendingUp },
                { label:"AI-Tagged Roles",    value: liveAI,     suffix:"+", color:"#F59E0B", icon:Zap },
              ].map(({ label, value, suffix, color, icon:Icon }) => (
                <div key={label} className="glass-card rounded-2xl p-4 text-center card-hover shadow-card">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center mx-auto mb-2"
                    style={{ background:`${color}18` }}>
                    <Icon className="w-4 h-4" style={{ color }} />
                  </div>
                  <div className="text-xl font-extrabold text-[#1F2937]">
                    <Counter to={value} suffix={suffix} />
                  </div>
                  <div className="text-[10px] text-[#6B7280] mt-0.5 leading-tight">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Layer flow ───────────────────────────────────────── */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-10">
          <div className="glass-card rounded-3xl p-6 shadow-card">
            <div className="text-center mb-5">
              <h2 className="text-base font-bold text-[#1F2937]">How It Works</h2>
              <p className="text-xs text-[#6B7280] mt-1">Two connected layers — live job signals power personalised intelligence</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {[
                { label:"Layer 1", name:"Job Market Dashboard",   desc:"Live scraping · Hiring trends · Skills demand · AI Vulnerability Index", color:"#5B7CFF", bg:"rgba(91,124,255,0.07)", icon:BarChart2, href:"/market-intel" },
                { label:"Layer 2", name:"Worker Intelligence",    desc:"AI Risk Score · Reskilling Path · Safer Roles · NLP skill extraction",    color:"#7C3AED", bg:"rgba(124,58,237,0.07)", icon:Shield,    href:"/assess" },
                { label:"Chatbot", name:"Context-Aware Advisor",  desc:"English + Hindi · Uses live data · No generic answers",                   color:"#06B6D4", bg:"rgba(6,182,212,0.07)",  icon:MessageSquare, href:"/chat" },
              ].map(({ label, name, desc, color, bg, icon:Icon, href }, i) => (
                <div key={label} className="flex items-center gap-3 flex-1">
                  <Link href={href}
                    className="flex-1 rounded-2xl p-4 border text-center card-hover transition-all"
                    style={{ background:bg, borderColor:`${color}30` }}>
                    <div className="w-9 h-9 rounded-xl mx-auto mb-2 flex items-center justify-center"
                      style={{ background:`linear-gradient(135deg,${color},${color}aa)` }}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider mb-0.5" style={{ color }}>{label}</div>
                    <div className="text-xs font-bold text-[#1F2937] mb-1">{name}</div>
                    <div className="text-[10px] text-[#6B7280] leading-relaxed">{desc}</div>
                  </Link>
                  {i < 2 && (
                    <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
                      style={{ background:"linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                      <ChevronRight className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Live data preview ────────────────────────────────── */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-12 grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Rising Skills */}
          <div className="glass-card rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background:"rgba(34,197,94,0.12)" }}>
                  <TrendingUp className="w-3.5 h-3.5 text-[#22C55E]" />
                </div>
                <span className="text-sm font-bold text-[#1F2937]">Rising Skills</span>
              </div>
              <Link href="/market-intel" className="text-[11px] font-semibold text-[#5B7CFF] hover:underline flex items-center gap-0.5">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="flex flex-col gap-1.5">
              {RISING_SKILLS.slice(0, 8).map(s => (
                <div key={s.skill} className="flex items-center justify-between">
                  <span className="text-[12px] text-[#374151] font-medium truncate mr-2">{s.skill}</span>
                  <span className="text-[11px] font-bold text-[#22C55E] shrink-0">+{s.growth_pct.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Risk Index */}
          <div className="glass-card rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background:"rgba(244,63,94,0.12)" }}>
                  <Shield className="w-3.5 h-3.5 text-[#F43F5E]" />
                </div>
                <span className="text-sm font-bold text-[#1F2937]">AI Risk Index</span>
              </div>
              <Link href="/market-intel" className="text-[11px] font-semibold text-[#5B7CFF] hover:underline flex items-center gap-0.5">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {AI_VULNERABILITY_SCORES.slice(0, 8).map(v => (
                <div key={`${v.role}-${v.city}`} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-semibold text-[#374151] truncate">{v.role}</div>
                    <div className="text-[10px] text-[#9CA3AF]">{v.city}</div>
                  </div>
                  <span className="chip shrink-0 text-[10px]"
                    style={{ color:RISK_COLOR[v.level], background:RISK_BG[v.level], borderColor:`${RISK_COLOR[v.level]}40` }}>
                    {v.score} · {v.level}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top cities */}
          <div className="glass-card rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background:"rgba(91,124,255,0.12)" }}>
                  <Building2 className="w-3.5 h-3.5 text-[#5B7CFF]" />
                </div>
                <span className="text-sm font-bold text-[#1F2937]">Top Cities</span>
              </div>
              <Link href="/market-intel" className="text-[11px] font-semibold text-[#5B7CFF] hover:underline flex items-center gap-0.5">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="flex flex-col gap-2.5">
              {topCities.map(c => (
                <div key={c.city}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[12px] font-semibold text-[#374151]">{c.city}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-[#9CA3AF]">{c.job_count.toLocaleString("en-IN")}</span>
                      <span className="text-[10px] font-bold" style={{ color: c.growth_pct >= 0 ? "#22C55E" : "#F43F5E" }}>
                        {c.growth_pct >= 0 ? "+" : ""}{c.growth_pct}%
                      </span>
                    </div>
                  </div>
                  <div className="prog-bar">
                    <div className="prog-fill"
                      style={{ width:`${(c.job_count/50000)*100}%`, background:"linear-gradient(90deg,#5B7CFF,#7C3AED)" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Feature cards ───────────────────────────────────── */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-14">
          <div className="text-center mb-7">
            <h2 className="text-2xl font-extrabold text-[#1F2937] mb-1">Transparent Methodology. No Black Boxes.</h2>
            <p className="text-sm text-[#6B7280]">Every score is explainable. Every path verified against live hiring.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon:BarChart2,    color:"#5B7CFF", title:"Live Hiring Trends",      desc:"Job volume trends across 20+ cities, 7d/30d/90d/1yr filters, sector & city breakdown.", href:"/market-intel" },
              { icon:Shield,       color:"#F43F5E", title:"AI Vulnerability Index",  desc:"0–100 risk score per role+city. Formula: hiring decline + AI mentions + automation potential.", href:"/market-intel" },
              { icon:Users,        color:"#7C3AED", title:"Personal Risk Engine",    desc:"Describe your daily work in 100–200 words. NLP extracts skills and computes your live risk.", href:"/assess" },
              { icon:BookOpen,     color:"#22C55E", title:"Reskilling Paths",        desc:"Week-by-week plans from NPTEL, SWAYAM and PMKVY. Verified against active hiring in your city.", href:"/reskill" },
            ].map(({ icon:Icon, color, title, desc, href }) => (
              <Link key={title} href={href}
                className="glass-card rounded-2xl p-5 card-hover shadow-card flex flex-col gap-3 group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background:`${color}14` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1F2937] mb-1">{title}</div>
                  <div className="text-[12px] text-[#6B7280] leading-relaxed">{desc}</div>
                </div>
                <div className="mt-auto flex items-center gap-1 text-[11px] font-bold" style={{ color }}>
                  Explore <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── CTA banner ──────────────────────────────────────── */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-20">
          <div className="rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden"
            style={{ background:"linear-gradient(135deg,#5B7CFF 0%,#7C3AED 55%,#F43F5E 100%)" }}>
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage:"radial-gradient(circle, white 1px, transparent 1px)", backgroundSize:"32px 32px" }} />
            <div className="relative">
              <CheckCircle2 className="w-10 h-10 text-white/80 mx-auto mb-3" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3 text-balance">
                Verified against live hiring in your city.
              </h2>
              <p className="text-white/75 text-sm mb-7 max-w-md mx-auto leading-relaxed">
                Your reskilling path is matched to jobs actively hiring right now — not last year&apos;s data.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/assess"
                  className="flex items-center justify-center gap-2 px-7 py-3 rounded-2xl bg-white font-bold text-sm hover:-translate-y-0.5 transition-all shadow-lg"
                  style={{ color:"#5B7CFF" }}>
                  <Users className="w-4 h-4" />
                  Get My Risk Score
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/chat"
                  className="flex items-center justify-center gap-2 px-7 py-3 rounded-2xl border border-white/40 text-white font-semibold text-sm hover:bg-white/10 hover:-translate-y-0.5 transition-all">
                  <MessageSquare className="w-4 h-4" />
                  Ask AI Advisor
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer ──────────────────────────────────────────── */}
        <footer className="border-t border-[rgba(31,41,55,0.07)] py-6 px-4 text-center">
          <p className="text-[11px] text-[#9CA3AF]">
            Skills Mirage · Open Workforce Intelligence · India ·
            Data from Naukri + LinkedIn ·{" "}
            <span className="text-[#5B7CFF] font-semibold">Transparent methodology</span>
          </p>
        </footer>
      </main>
    </div>
  )
}
