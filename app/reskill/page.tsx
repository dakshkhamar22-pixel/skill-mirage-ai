"use client"

import { useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import Nav from "@/components/nav"
import {
  Brain, Zap, BookOpen, Clock, TrendingUp, ArrowRight,
  CheckCircle2, ExternalLink, Target, ChevronDown, ChevronUp,
  MessageSquare, BarChart2,
} from "lucide-react"
import {
  generateReskillPlan, CITIES, type ReskillPlan,
  type WorkerProfile,
} from "@/lib/data"
import { PlatformBadge, ProgressBar } from "@/components/ui-primitives"
import { cn } from "@/lib/utils"

const platformColor = (p: string) =>
  p === "NPTEL"  ? "#00d4ff" :
  p === "SWAYAM" ? "#00d68f" : "#f5a623"

// ─── Week card ─────────────────────────────────────────────────
function WeekCard({ week, index, isActive, onToggle }: {
  week: { week_range: string; course: { name: string; platform: string; url: string; duration_weeks: number; hours_per_week: number; skills_covered: string[] }; tasks: string[] }
  index: number
  isActive: boolean
  onToggle: () => void
}) {
  const color = platformColor(week.course.platform)
  return (
    <div
      className={cn(
        "rounded-xl border transition-all overflow-hidden",
        isActive ? "border-opacity-60 shadow-lg" : "border-border hover:border-primary/20"
      )}
      style={{ borderColor: isActive ? `${color}40` : undefined, background: isActive ? `${color}06` : "rgba(13,20,32,0.85)" }}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-4 text-left"
      >
        {/* Week badge */}
        <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 border text-xs font-bold font-mono"
          style={{ background: `${color}14`, borderColor: `${color}30`, color }}>
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-foreground">{week.week_range}</span>
            <PlatformBadge platform={week.course.platform} />
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{week.course.name}</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-1 text-[10px] text-muted-foreground">
            <Clock className="w-3 h-3" />
            {week.course.hours_per_week}h/wk
          </div>
          {isActive ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </button>

      {isActive && (
        <div className="border-t px-4 pb-4 pt-3 flex flex-col gap-3 fade-in" style={{ borderColor: `${color}20` }}>
          {/* Tasks */}
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tasks</p>
            <div className="flex flex-col gap-1.5">
              {week.tasks.map((task, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color }} />
                  <span className="text-xs text-foreground">{task}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Skills covered */}
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Skills you will gain</p>
            <div className="flex flex-wrap gap-1.5">
              {week.course.skills_covered.map(s => (
                <span key={s} className="chip border-border text-muted-foreground text-[10px] hover:border-primary/30 hover:text-foreground transition-colors">{s}</span>
              ))}
            </div>
          </div>

          {/* Course link */}
          <a
            href={week.course.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all hover:bg-opacity-20 w-fit"
            style={{ color, borderColor: `${color}30`, background: `${color}0a` }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Open {week.course.name} on {week.course.platform}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </div>
  )
}

// ─── Plan card header ──────────────────────────────────────────
function PlanHeader({ plan, isSelected, onSelect }: { plan: ReskillPlan; isSelected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full rounded-xl border p-4 text-left transition-all flex items-start gap-4",
        isSelected ? "border-primary/40 bg-primary/5 glow-electric" : "border-border glass-card hover:border-primary/20"
      )}
    >
      <div className="flex flex-col gap-0.5 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold text-foreground">{plan.target_role}</span>
          {isSelected && <span className="chip border-primary/30 text-primary bg-primary/5 text-[9px]">Selected</span>}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
          {[
            { icon: Clock, v: `${plan.total_weeks} weeks`, c: "#00d4ff" },
            { icon: BookOpen, v: `${plan.total_hours}h total`, c: "#f5a623" },
            { icon: TrendingUp, v: `+${plan.salary_uplift_pct}% salary`, c: "#00d68f" },
            { icon: Target, v: `${plan.hiring_count_in_city} local jobs`, c: "#a78bfa" },
          ].map(({ icon: Icon, v, c }) => (
            <div key={v} className="flex items-center gap-1 text-[11px]" style={{ color: c }}>
              <Icon className="w-3 h-3" />
              <span className="font-medium">{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-lg font-bold font-mono text-emerald-400">{plan.match_score}%</span>
        <span className="text-[10px] text-muted-foreground">match</span>
      </div>
    </button>
  )
}

// ─── Suspense wrapper (required for useSearchParams) ───────────
export default function ReskillPageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-14 bg-background grid-bg flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-primary/30 border-t-primary spin-slow" />
          Loading reskilling paths…
        </div>
      </div>
    }>
      <ReskillPage />
    </Suspense>
  )
}

// ─── Main page ─────────────────────────────────────────────────
function ReskillPage() {
  const params = useSearchParams()
  const role = params.get("role") ?? "BPO Voice Agent"
  const city = params.get("city") ?? "Pune"
  const exp  = parseInt(params.get("exp") ?? "2")

  const profile: WorkerProfile = {
    job_title: role,
    city,
    experience: exp,
    writeup: `I work as a ${role} in ${city} and want to transition to a safer career.`,
  }

  const plans = generateReskillPlan(profile, 75)
  const [selectedPlan, setSelectedPlan] = useState(0)
  const [openWeek, setOpenWeek] = useState<number | null>(0)

  const plan = plans[selectedPlan]
  const cityData = CITIES.find(c => c.city === city)

  // Progress calculation
  const completedWeeks = 0
  const progressPct = (completedWeeks / (plan?.total_weeks ?? 8)) * 100

  if (!plan) return null

  return (
    <>
      <Nav />
      <main className="min-h-screen pt-14 bg-background grid-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

          {/* ── Header ── */}
          <div className="flex flex-col gap-2 mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Brain className="w-4 h-4 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">Reskilling Path Generator</span>
            </div>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl font-bold text-foreground text-balance">Your Personalised Reskilling Path</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {role} · {city} · {exp} yr{exp !== 1 ? "s" : ""} exp · {plans.length} path{plans.length > 1 ? "s" : ""} available
                </p>
              </div>
              <Link
                href="/assess"
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
              >
                <BarChart2 className="w-3.5 h-3.5" />
                Re-assess risk
              </Link>
            </div>
          </div>

          {/* ── Plan selector ── */}
          {plans.length > 1 && (
            <div className="flex flex-col gap-3 mb-6">
              <h2 className="text-sm font-semibold text-foreground">Choose Your Transition Path</h2>
              <div className="flex flex-col gap-2">
                {plans.map((p, i) => (
                  <PlanHeader
                    key={p.target_role}
                    plan={p}
                    isSelected={i === selectedPlan}
                    onSelect={() => { setSelectedPlan(i); setOpenWeek(0) }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* ── Week-by-week plan ── */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-semibold text-foreground">
                  Week-by-Week Plan — {plan.target_role}
                </h2>
                <span className="text-[11px] text-muted-foreground">{plan.total_weeks} weeks · {plan.total_hours}h</span>
              </div>

              {/* Timeline progress */}
              <div className="glass-card rounded-xl p-4 mb-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Overall Progress</span>
                  <span className="text-xs font-mono text-primary">Week 0 / {plan.total_weeks}</span>
                </div>
                <ProgressBar value={progressPct} color="#00d4ff" />
                <div className="flex justify-between mt-1.5">
                  <span className="text-[10px] text-muted-foreground">Start</span>
                  {plan.weeks.map((w) => (
                    <span key={w.week_range} className="text-[10px] text-muted-foreground">{w.week_range.split("–")[1] || w.week_range}</span>
                  ))}
                </div>
              </div>

              {/* Week cards */}
              <div className="flex flex-col gap-2">
                {plan.weeks.map((week, i) => (
                  <WeekCard
                    key={i}
                    week={week}
                    index={i}
                    isActive={openWeek === i}
                    onToggle={() => setOpenWeek(openWeek === i ? null : i)}
                  />
                ))}
              </div>

              {/* All courses list */}
              <div className="glass-card rounded-xl p-4 mt-2">
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">All Courses in This Path</h3>
                <div className="flex flex-col gap-2">
                  {plan.weeks.map((w, i) => (
                    <a
                      key={i}
                      href={w.course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-2.5 rounded-lg border border-border hover:border-primary/30 transition-colors group"
                    >
                      <PlatformBadge platform={w.course.platform} />
                      <span className="flex-1 text-xs text-foreground group-hover:text-primary transition-colors">{w.course.name}</span>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {w.course.duration_weeks}wk · {w.course.hours_per_week}h/wk
                      </div>
                      <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Sidebar ── */}
            <div className="flex flex-col gap-4">

              {/* Plan summary */}
              <div className="glass-card rounded-xl p-4">
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Path Summary</h3>
                <div className="flex flex-col gap-3">
                  {[
                    { l: "Target Role",    v: plan.target_role,          c: "#00d4ff", icon: Target },
                    { l: "Total Duration", v: `${plan.total_weeks} weeks`, c: "#f5a623", icon: Clock },
                    { l: "Study Hours",    v: `${plan.total_hours}h total`, c: "#a78bfa", icon: BookOpen },
                    { l: "Salary Uplift",  v: `+${plan.salary_uplift_pct}%`, c: "#00d68f", icon: TrendingUp },
                    { l: "Local Jobs",     v: `${plan.hiring_count_in_city} in ${city}`, c: "#f5a623", icon: BarChart2 },
                    { l: "Match Score",    v: `${plan.match_score}% fit`,   c: "#00d68f", icon: CheckCircle2 },
                  ].map(({ l, v, c, icon: Icon }) => (
                    <div key={l} className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: c }} />
                      <span className="text-[11px] text-muted-foreground flex-1">{l}</span>
                      <span className="text-xs font-semibold" style={{ color: c }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rationale */}
              <div className="glass-card rounded-xl p-4 border border-primary/15">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-3.5 h-3.5 text-primary" />
                  <h3 className="text-xs font-semibold text-foreground">Why This Path?</h3>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{plan.rationale}</p>
              </div>

              {/* City stats */}
              {cityData && (
                <div className="glass-card rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">{city} Market</h3>
                  <div className="flex flex-col gap-2.5">
                    <ProgressBar
                      label="Job Market Health"
                      value={Math.min(100, 50 + cityData.growth_pct * 3)}
                      color="#00d4ff"
                      sub={`${cityData.growth_pct > 0 ? "+" : ""}${cityData.growth_pct}%`}
                    />
                    <ProgressBar
                      label="AI Risk (city avg)"
                      value={cityData.ai_vulnerability}
                      color={cityData.ai_vulnerability >= 55 ? "#ff4757" : "#f5a623"}
                      sub={`${cityData.ai_vulnerability}/100`}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {cityData.top_sectors.map(s => (
                      <span key={s} className="chip border-border text-muted-foreground text-[10px]">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Platform legend */}
              <div className="glass-card rounded-xl p-4">
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Course Platforms</h3>
                {[
                  { p: "NPTEL",  c: "#00d4ff", d: "IIT/IISc certified. Industry-recognized. Free." },
                  { p: "SWAYAM", c: "#00d68f", d: "UGC/AICTE MOOCs. Credit transfer eligible." },
                  { p: "PMKVY",  c: "#f5a623", d: "Govt vocational. Job placement linked." },
                ].map(({ p, c, d }) => (
                  <div key={p} className="flex items-start gap-2 mb-2 last:mb-0">
                    <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: c }} />
                    <div>
                      <span className="text-xs font-semibold" style={{ color: c }}>{p}</span>
                      <p className="text-[10px] text-muted-foreground">{d}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <Link
                href="/chat"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-primary/30 bg-primary/5 text-primary text-xs font-semibold hover:bg-primary/10 transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Ask AI Advisor about this plan
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
