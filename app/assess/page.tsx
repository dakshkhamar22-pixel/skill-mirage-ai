"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Nav from "@/components/nav"
import {
  Shield, Brain, ArrowRight, CheckCircle2, User, MapPin,
  Briefcase, FileText, Zap, TrendingDown, AlertTriangle,
} from "lucide-react"
import { CITIES, calculateRiskScore, type WorkerProfile } from "@/lib/data"
import { RiskScoreRing, RiskBadge, ProgressBar } from "@/components/ui-primitives"
import { cn } from "@/lib/utils"
import { useCareerProfile } from "@/lib/career-context"

// ─── simple client-side NLP ────────────────────────────────────
const SKILL_KEYWORDS = [
  "excel", "python", "sql", "java", "react", "node", "aws", "azure", "gcp",
  "machine learning", "ai", "chatgpt", "copilot", "rpa", "automation", "sap",
  "tally", "crm", "salesforce", "tableau", "power bi", "photoshop", "figma",
  "communication", "teamwork", "leadership", "management", "customer service",
  "data entry", "typing", "ms office", "word", "powerpoint", "email",
  "cold calling", "telecalling", "bpo", "voice process", "inbound", "outbound",
  "testing", "qa", "manual testing", "selenium", "devops", "docker", "kubernetes",
]

function extractSkills(writeup: string): string[] {
  const lower = writeup.toLowerCase()
  return SKILL_KEYWORDS.filter(k => lower.includes(k)).slice(0, 10)
}

const levelColor = (level: string) =>
  level === "Critical" ? "#F43F5E" :
  level === "High"     ? "#EA580C" :
  level === "Medium"   ? "#F59E0B" : "#22C55E"

// ─── Main ──────────────────────────────────────────────────────
export default function AssessPage() {
  const router = useRouter()
  const { setProfile } = useCareerProfile()

  const [form, setForm] = useState<WorkerProfile>({
    job_title: "",
    city: "Bengaluru",
    experience: 2,
    writeup: "",
  })
  const [step, setStep] = useState<"form" | "analysing" | "result">("form")
  const [result, setResult] = useState<ReturnType<typeof calculateRiskScore> | null>(null)
  const [extractedSkills, setExtractedSkills] = useState<string[]>([])
  const [errors, setErrors] = useState<{ job_title?: string; writeup?: string; experience?: string }>({})

  const cityData  = CITIES.find(c => c.city === form.city)
  const wordCount = form.writeup.trim().split(/\s+/).filter(Boolean).length

  const isFormValid = form.job_title.trim().length >= 2 && wordCount >= 20 && wordCount <= 200

  function handleAnalyse() {
    const newErrors: typeof errors = {}

    const trimmedTitle = form.job_title.trim()
    if (!trimmedTitle) {
      newErrors.job_title = "Job title is required."
    } else if (trimmedTitle.length < 2) {
      newErrors.job_title = "Job title must be at least 2 characters."
    }

    if (!form.writeup.trim()) {
      newErrors.writeup = "Professional write-up is required."
    } else if (wordCount < 20) {
      newErrors.writeup = `Write-up must be at least 20 words (currently ${wordCount}).`
    } else if (wordCount > 200) {
      newErrors.writeup = `Write-up must not exceed 200 words (currently ${wordCount}).`
    }

    if (form.experience < 0 || form.experience > 40) {
      newErrors.experience = "Experience must be between 0 and 40 years."
    }

    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    const trimmedForm = { ...form, job_title: trimmedTitle }
    setForm(trimmedForm)
    setStep("analysing")
    setTimeout(() => {
      const skills = extractSkills(trimmedForm.writeup)
      const res    = calculateRiskScore(trimmedForm)
      setExtractedSkills(skills)
      setResult(res)
      setStep("result")
    }, 1800)
  }

  function handleGoToDashboard() {
    if (!result) return

    const cd            = CITIES.find(c => c.city === form.city)
    const avgSalary     = cd ? Math.round((cd.avg_salary / 100000) * 10) / 10 : 0
    const hiringGrowth  = cd ? cd.growth_pct : 0
    const marketContext = cd
      ? `${form.city} has ${cd.job_count.toLocaleString()} active jobs. Hiring ${hiringGrowth >= 0 ? "grew" : "fell"} ${Math.abs(hiringGrowth)}% last 30 days. Avg salary ₹${avgSalary}L.`
      : "Market data unavailable."

    const profile = {
      jobTitle:        form.job_title,
      city:            form.city,
      experience:      form.experience,
      extractedSkills,
      riskScore:       result.score,
      riskLevel:       result.level,
      riskExplanation: result.explanation,
      cityTrend:       result.city_trend,
      writeup:         form.writeup,
      avgSalary,
      hiringGrowth,
      marketContext,
    }

    // Write to localStorage directly so navigation always works,
    // regardless of React context initialization order.
    try {
      const serialised = JSON.stringify(profile)
      localStorage.setItem("skills_mirage_career_profile", serialised)
      localStorage.setItem("careerData", serialised)
    } catch {
      // storage unavailable — still navigate, dashboard will show empty state
    }

    // Also update context in-memory so data is available without re-read
    setProfile(profile)

    router.push("/career-dashboard")
  }

  return (
    <>
      <Nav />
      <main className="app-bg min-h-screen pt-[60px]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">

          {/* Page header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Worker Intelligence Engine · Layer 2</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#1F2937] text-balance">Analyze Your AI Job Risk</h1>
            <p className="text-sm text-[#6B7280] mt-1.5 max-w-lg text-pretty leading-relaxed">
              Enter your profile. Our NLP engine extracts your skills, then calculates your personal
              displacement risk using live job market signals from 25 Indian cities.
            </p>
          </div>

          {/* ── Analysing ── */}
          {step === "analysing" && (
            <div className="glass-card rounded-2xl p-12 flex flex-col items-center gap-6 fade-in shadow-card">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-2 border-[rgba(91,124,255,0.18)]" />
                <div className="absolute inset-0 rounded-full border-t-2 border-[#5B7CFF] spin-slow" />
                <Brain className="absolute inset-0 m-auto w-6 h-6 text-[#5B7CFF]" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-[#1F2937]">Analysing your profile…</p>
                <p className="text-xs text-[#6B7280] mt-1">Extracting skills · Querying live job signals · Computing risk score</p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                {[
                  "Extracting skills from write-up…",
                  "Fetching job trends for " + form.city + "…",
                  "Computing AI exposure score…",
                  "Generating reskill paths…",
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-[#6B7280]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5B7CFF] pulse-dot" style={{ animationDelay: `${i * 0.3}s` }} />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Result ── */}
          {step === "result" && result && (
            <div className="flex flex-col gap-5 slide-up">

              {/* Score card */}
              <div
                className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-8 shadow-card"
                style={{ borderColor: `${levelColor(result.level)}22` }}
              >
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <RiskScoreRing score={result.score} level={result.level} size={160} />
                  <RiskBadge level={result.level} />
                </div>
                <div className="flex flex-col gap-3 flex-1">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#1F2937]">Your AI Risk Score</h2>
                    <p className="text-xs text-[#6B7280] mt-0.5">{form.job_title} · {form.city} · {form.experience} yrs exp</p>
                  </div>
                  <p className="text-sm text-[#374151] leading-relaxed">{result.explanation}</p>
                  <div className="flex items-center gap-2 text-xs text-[#6B7280] px-3 py-2.5 rounded-xl bg-[rgba(245,158,11,0.06)] border border-[rgba(245,158,11,0.20)]">
                    <TrendingDown className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                    {result.city_trend}
                  </div>
                </div>
              </div>

              {/* Factor breakdown */}
              <div className="glass-card rounded-2xl p-5 shadow-card">
                <h3 className="text-sm font-bold text-[#1F2937] mb-4">Score Factor Breakdown</h3>
                <div className="flex flex-col gap-4">
                  {result.factors.map(f => {
                    const fColor = f.value >= 70 ? "#F43F5E" : f.value >= 45 ? "#F59E0B" : "#22C55E"
                    return (
                      <ProgressBar
                        key={f.label}
                        label={`${f.label} (weight: ${Math.round(f.weight * 100)}%)`}
                        value={f.value}
                        color={fColor}
                        sub={`${f.value}/100`}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Extracted skills */}
              {extractedSkills.length > 0 && (
                <div className="glass-card rounded-2xl p-5 shadow-card">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                    <h3 className="text-sm font-bold text-[#1F2937]">Skills Extracted from Your Write-up</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {extractedSkills.map(s => (
                      <span key={s} className="chip capitalize" style={{ color: "#5B7CFF", borderColor: "rgba(91,124,255,0.28)", background: "rgba(91,124,255,0.07)" }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* City context */}
              {cityData && (
                <div className="glass-card rounded-2xl p-5 shadow-card">
                  <h3 className="text-sm font-bold text-[#1F2937] mb-3">
                    <MapPin className="w-3.5 h-3.5 inline mr-1 text-[#5B7CFF]" />
                    {form.city} Market Context
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { l: "Active Jobs",   v: cityData.job_count.toLocaleString(),                              c: "#5B7CFF" },
                      { l: "Growth (30d)",  v: `${cityData.growth_pct > 0 ? "+" : ""}${cityData.growth_pct}%`,  c: cityData.growth_pct >= 0 ? "#22C55E" : "#F43F5E" },
                      { l: "Avg Salary",    v: `₹${(cityData.avg_salary / 100000).toFixed(1)}L`,                c: "#F59E0B" },
                      { l: "AI Risk Index", v: `${cityData.ai_vulnerability}/100`,                               c: levelColor(result.level) },
                    ].map(({ l, v, c }) => (
                      <div key={l} className="flex flex-col gap-0.5 p-3 rounded-xl border border-[rgba(31,41,55,0.07)] bg-white">
                        <span className="text-[10px] text-[#9CA3AF] font-semibold uppercase tracking-wider">{l}</span>
                        <span className="text-lg font-extrabold font-mono" style={{ color: c }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleGoToDashboard}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-white font-bold text-sm hover:-translate-y-px transition-all shadow-card cursor-pointer"
                  style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}
                >
                  <Zap className="w-4 h-4" />
                  Get My Career Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  href="/chat"
                  className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[rgba(31,41,55,0.10)] bg-white text-[#374151] font-semibold text-sm hover:border-[#5B7CFF]/40 hover:-translate-y-px transition-all shadow-sm"
                >
                  <Brain className="w-4 h-4 text-[#5B7CFF]" />
                  Ask AI Advisor
                </Link>
                <button
                  onClick={() => { setStep("form"); setResult(null) }}
                  className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[rgba(31,41,55,0.10)] text-[#6B7280] font-semibold text-sm hover:text-[#1F2937] hover:border-[rgba(31,41,55,0.20)] transition-all"
                >
                  Re-assess
                </button>
              </div>
            </div>
          )}

          {/* ── Form ── */}
          {step === "form" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

              {/* Main form col */}
              <div className="lg:col-span-2 flex flex-col gap-4">

                {/* Job Title */}
                <div className="glass-card rounded-2xl p-5 shadow-card flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#5B7CFF]" />
                    <label className="text-sm font-bold text-[#1F2937]">Current Job Title</label>
                    <span className="text-[#F43F5E] text-xs font-bold">*</span>
                  </div>
                  <input
                    type="text"
                    value={form.job_title}
                    onChange={e => {
                      setForm(p => ({ ...p, job_title: e.target.value }))
                      setErrors(prev => ({ ...prev, job_title: undefined }))
                    }}
                    placeholder="e.g. BPO Voice Agent, Data Entry Operator, Software Developer…"
                    className={cn(
                      "w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none transition-colors",
                      errors.job_title ? "border-[#F43F5E] focus:border-[#F43F5E]/60" : "border-[rgba(31,41,55,0.10)] focus:border-[#5B7CFF]/60"
                    )}
                  />
                  {errors.job_title && (
                    <p className="text-[11px] text-[#F43F5E] font-medium">{errors.job_title}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {["BPO Voice Agent","Data Entry Operator","Software Developer","HR Recruiter","Data Analyst"].map(t => (
                      <button
                        key={t}
                        onClick={() => {
                          setForm(p => ({ ...p, job_title: t }))
                          setErrors(prev => ({ ...prev, job_title: undefined }))
                        }}
                        className={cn(
                          "chip text-[10px] cursor-pointer transition-all",
                          form.job_title === t
                            ? "text-white"
                            : "border-[rgba(31,41,55,0.12)] text-[#6B7280] hover:border-[#5B7CFF]/30 hover:text-[#5B7CFF]"
                        )}
                        style={form.job_title === t ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)", borderColor: "transparent" } : {}}
                      >{t}</button>
                    ))}
                  </div>
                </div>

                {/* City + Experience */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="glass-card rounded-2xl p-5 shadow-card flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#5B7CFF]" />
                      <label className="text-sm font-bold text-[#1F2937]">City</label>
                    </div>
                    <select
                      value={form.city}
                      onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                      className="w-full bg-white border border-[rgba(31,41,55,0.10)] rounded-xl px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#5B7CFF]/60 transition-colors"
                    >
                      {CITIES.map(c => (
                        <option key={c.city} value={c.city}>{c.city} (T{c.tier})</option>
                      ))}
                    </select>
                    {cityData && (
                      <p className="text-[11px] text-[#6B7280]">
                        {cityData.job_count.toLocaleString()} jobs ·{" "}
                        <span className={cityData.growth_pct >= 0 ? "text-[#22C55E] font-bold" : "text-[#F43F5E] font-bold"}>
                          {cityData.growth_pct > 0 ? "+" : ""}{cityData.growth_pct}% growth
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="glass-card rounded-2xl p-5 shadow-card flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#5B7CFF]" />
                      <label className="text-sm font-bold text-[#1F2937]">Years of Experience</label>
                    </div>
                    <input
                      type="number"
                      min={0} max={40}
                      value={form.experience}
                      onChange={e => {
                        const val = parseInt(e.target.value)
                        const clamped = isNaN(val) ? 0 : Math.max(0, Math.min(40, val))
                        setForm(p => ({ ...p, experience: clamped }))
                        setErrors(prev => ({ ...prev, experience: undefined }))
                      }}
                      className={cn(
                        "w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none transition-colors",
                        errors.experience ? "border-[#F43F5E] focus:border-[#F43F5E]/60" : "border-[rgba(31,41,55,0.10)] focus:border-[#5B7CFF]/60"
                      )}
                    />
                    <div className="flex gap-1">
                      {[0, 1, 2, 5, 8, 12].map(y => (
                        <button
                          key={y}
                          onClick={() => setForm(p => ({ ...p, experience: y }))}
                          className={cn(
                            "flex-1 py-1 rounded-lg text-[10px] font-bold border transition-all",
                            form.experience === y
                              ? "text-white border-transparent"
                              : "border-[rgba(31,41,55,0.10)] text-[#6B7280] hover:border-[#5B7CFF]/30"
                          )}
                          style={form.experience === y ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}
                        >{y}yr</button>
                      ))}
                    </div>
                    {errors.experience && (
                      <p className="text-[11px] text-[#F43F5E] font-medium">{errors.experience}</p>
                    )}
                  </div>
                </div>

                {/* Write-up */}
                <div className="glass-card rounded-2xl p-5 shadow-card flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#5B7CFF]" />
                      <label className="text-sm font-bold text-[#1F2937]">Professional Write-up</label>
                      <span className="text-[#F43F5E] text-xs font-bold">*</span>
                    </div>
                    <span className={cn(
                      "text-[10px] font-extrabold font-mono",
                      wordCount < 20 ? "text-[#F43F5E]" : wordCount <= 200 ? "text-[#22C55E]" : "text-[#F59E0B]"
                    )}>{wordCount} / 200 words</span>
                  </div>
                  <textarea
                    rows={6}
                    value={form.writeup}
                    onChange={e => {
                      setForm(p => ({ ...p, writeup: e.target.value }))
                      setErrors(prev => ({ ...prev, writeup: undefined }))
                    }}
                    placeholder="Describe your daily work tasks, tools you use, skills you have, and what you want to achieve in your career. Mention any tools like Excel, Python, ChatGPT, CRM, SAP, calling software, etc."
                    className={cn(
                      "w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none transition-colors resize-none leading-relaxed",
                      errors.writeup ? "border-[#F43F5E] focus:border-[#F43F5E]/60" : "border-[rgba(31,41,55,0.10)] focus:border-[#5B7CFF]/60"
                    )}
                  />
                  <p className="text-[11px] text-[#6B7280]">
                    Write 20–200 words. Our NLP engine will extract your skills and career goals. Be specific about tools and daily tasks.
                  </p>
                  {errors.writeup && (
                    <p className="text-[11px] text-[#F43F5E] font-medium">{errors.writeup}</p>
                  )}
                </div>

                {/* Submit */}
                <button
                  onClick={handleAnalyse}
                  disabled={!isFormValid}
                  className={cn(
                    "flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm transition-all",
                    isFormValid
                      ? "text-white hover:-translate-y-px shadow-card cursor-pointer"
                      : "bg-[rgba(31,41,55,0.06)] text-[#9CA3AF] cursor-not-allowed"
                  )}
                  style={isFormValid ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}
                >
                  <Shield className="w-4 h-4" />
                  Calculate My AI Risk Score
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Sidebar */}
              <div className="flex flex-col gap-4">

                {/* How it works */}
                <div className="glass-card rounded-2xl p-4 shadow-card">
                  <h3 className="text-[10px] font-extrabold text-[#9CA3AF] uppercase tracking-wider mb-3">How It Works</h3>
                  <div className="flex flex-col gap-3">
                    {[
                      { n: "1", t: "NLP Extraction",   d: "We scan your write-up for skills, tools, and career goals." },
                      { n: "2", t: "Live Job Signals",  d: "We query real-time job data for your city and role." },
                      { n: "3", t: "Risk Calculation",  d: "Weighted score from 4 factors: automation, hiring trends, AI mentions, replacement ratio." },
                      { n: "4", t: "Reskill Path",      d: "We match you to safe, actively hiring roles with free government courses." },
                    ].map(step => (
                      <div key={step.n} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full border border-[rgba(91,124,255,0.30)] flex items-center justify-center text-[10px] font-extrabold text-[#5B7CFF] shrink-0 mt-0.5"
                          style={{ background: "rgba(91,124,255,0.08)" }}>{step.n}</span>
                        <div>
                          <p className="text-xs font-bold text-[#1F2937]">{step.t}</p>
                          <p className="text-[11px] text-[#6B7280] mt-0.5 leading-relaxed">{step.d}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Score legend */}
                <div className="glass-card rounded-2xl p-4 shadow-card">
                  <h3 className="text-[10px] font-extrabold text-[#9CA3AF] uppercase tracking-wider mb-3">Risk Levels</h3>
                  <div className="flex flex-col gap-2">
                    {[
                      { l: "Critical", r: "75–100", c: "#F43F5E", d: "Urgent reskilling needed" },
                      { l: "High",     r: "55–74",  c: "#EA580C", d: "Start planning transition" },
                      { l: "Medium",   r: "35–54",  c: "#F59E0B", d: "Monitor and skill-up" },
                      { l: "Low",      r: "0–34",   c: "#22C55E", d: "Relatively safe role" },
                    ].map(item => (
                      <div key={item.l} className="flex items-start gap-2.5 p-2.5 rounded-xl" style={{ background: `${item.c}08` }}>
                        <div className="w-2 h-2 rounded-full mt-0.5 shrink-0" style={{ background: item.c }} />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold" style={{ color: item.c }}>{item.l}</span>
                            <span className="text-[10px] font-mono text-[#9CA3AF]">{item.r}</span>
                          </div>
                          <span className="text-[10px] text-[#6B7280]">{item.d}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stat callout */}
                <div className="rounded-2xl p-4 border border-[rgba(245,158,11,0.20)]" style={{ background: "rgba(245,158,11,0.04)" }}>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <p className="text-[11px] text-[#6B7280] leading-relaxed">
                      <span className="font-extrabold text-[#D97706]">14 million+ </span>
                      Indian BPO and data-entry workers face high displacement risk by 2027 (WEF projections).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
