"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Brain, TrendingDown, Zap, Users, MapPin, BarChart3, Shield } from "lucide-react"
import { PLATFORM_STATS } from "@/lib/data"

interface HeroSectionProps {
  onNavigate: (section: "dashboard" | "worker" | "employer") => void
}

const TICKER_ALERTS = [
  "BPO Voice hiring in Pune dropped 34% — 12,400 jobs at risk",
  "GenAI Developer demand surged 165% in Bengaluru this month",
  "Data Entry roles in Jaipur declining 41% — AI displacement accelerating",
  "ML Engineer postings up 88% across Tier-1 cities",
  "Kolkata BPO sector shows critical vulnerability — score 79/100",
  "NPTEL Python course enrolments jumped 240% in last 30 days",
  "EV Technology skills demand grew 64% — Auto sector reshaping",
]

const STATS = [
  { value: "4.3L+",   label: "Jobs Indexed",        icon: BarChart3, color: "#00d4ff" },
  { value: "25",      label: "Cities Covered",       icon: MapPin,    color: "#f5a623" },
  { value: "1,840",   label: "Skills Tracked",       icon: Brain,     color: "#00d68f" },
  { value: "12,480",  label: "Workers Assessed",     icon: Users,     color: "#a78bfa" },
]

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const [tickerIdx, setTickerIdx] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setTickerIdx(i => (i + 1) % TICKER_ALERTS.length)
        setVisible(true)
      }, 300)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden grid-bg">
      {/* Background orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: "radial-gradient(circle, #00d4ff, transparent)" }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl" style={{ background: "radial-gradient(circle, #f5a623, transparent)" }} />
        <div className="absolute top-2/3 left-1/3 w-64 h-64 rounded-full opacity-6 blur-3xl" style={{ background: "radial-gradient(circle, #a78bfa, transparent)" }} />
      </div>

      {/* Live ticker */}
      <div className="fixed top-16 left-0 right-0 z-40 h-9 flex items-center overflow-hidden" style={{ background: "rgba(0,212,255,0.06)", borderBottom: "1px solid rgba(0,212,255,0.15)" }}>
        <div className="flex items-center gap-3 px-4">
          <span className="chip text-[10px]" style={{ borderColor: "rgba(255,71,87,0.4)", color: "#ff4757", background: "rgba(255,71,87,0.1)" }}>
            ALERT
          </span>
          <span
            className="text-xs text-muted-foreground transition-opacity duration-300"
            style={{ opacity: visible ? 1 : 0 }}
          >
            {TICKER_ALERTS[tickerIdx]}
          </span>
        </div>
      </div>

      {/* Main hero content */}
      <div className="flex-1 flex flex-col items-center justify-center pt-32 pb-16 px-4 text-center max-w-5xl mx-auto w-full">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 slide-up" style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)" }}>
          <Zap size={12} className="text-primary" />
          <span className="text-xs font-semibold text-primary tracking-widest uppercase">India's Open Workforce Intelligence System</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight text-balance slide-up" style={{ animationDelay: "0.1s" }}>
          Will AI Replace
          <br />
          <span style={{ background: "linear-gradient(135deg, #00d4ff, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Your Job?
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed mb-10 text-pretty slide-up" style={{ animationDelay: "0.2s" }}>
          Real-time AI risk analysis for 4.3L+ Indian job postings. Know your vulnerability score, discover safe careers, and get a personalised reskilling path — in under 2 minutes.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16 slide-up" style={{ animationDelay: "0.3s" }}>
          <button
            onClick={() => onNavigate("worker")}
            className="flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-sm transition-all hover:scale-105 glow-electric"
            style={{ background: "#00d4ff", color: "#080c14" }}
          >
            <Brain size={18} />
            Check My AI Risk Score
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => onNavigate("dashboard")}
            className="flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-sm border border-border text-foreground hover:bg-secondary transition-all"
          >
            <BarChart3 size={18} />
            Explore Job Market
          </button>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl slide-up" style={{ animationDelay: "0.4s" }}>
          {STATS.map(({ value, label, icon: Icon, color }) => (
            <div key={label} className="glass-card rounded-xl p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 rounded-lg" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                  <Icon size={16} style={{ color }} />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground" style={{ color }}>{value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom feature strips */}
      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: TrendingDown, color: "#ff4757", title: "Displacement Alerts", desc: "Real-time early warnings for roles facing rapid AI-driven decline across 25 Indian cities." },
            { icon: Brain,        color: "#00d4ff", title: "Personal Risk Engine", desc: "NLP-powered profile analysis with transparent 0–100 vulnerability scoring methodology." },
            { icon: Shield,       color: "#00d68f", title: "Free Reskilling Paths", desc: "Week-by-week plans using PMKVY, SWAYAM & NPTEL — India's free government courses." },
          ].map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="flex gap-4 items-start">
              <div className="p-2.5 rounded-lg flex-shrink-0" style={{ background: `${color}18`, border: `1px solid ${color}25` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground mb-1">{title}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
