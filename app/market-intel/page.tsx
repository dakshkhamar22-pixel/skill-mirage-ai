"use client"

import { useState } from "react"
import Nav from "@/components/nav"
import TabA from "@/components/dashboard/tab-a-hiring"
import TabB from "@/components/dashboard/tab-b-skills"
import TabC from "@/components/dashboard/tab-c-vulnerability"
import { BarChart2, BookOpen, Shield, ArrowRight, RefreshCw } from "lucide-react"
import Link from "next/link"
import { PLATFORM_STATS } from "@/lib/data"

const TABS = [
  { id:"hiring",        label:"Hiring Trends",       short:"Trends",  icon:BarChart2, color:"#5B7CFF", desc:"Job volumes by city, sector, and role across 20+ Indian cities with time filters." },
  { id:"skills",        label:"Skills Intelligence", short:"Skills",  icon:BookOpen,  color:"#22C55E", desc:"Top rising and declining skills with NLP-extracted growth signals and gap analysis." },
  { id:"vulnerability", label:"AI Vulnerability",    short:"AI Risk", icon:Shield,    color:"#F43F5E", desc:"Composite AI displacement risk scores for every role — transparent formula." },
]

export default function MarketIntelPage() {
  const [tab, setTab] = useState("hiring")
  const active = TABS.find(t => t.id === tab)!

  return (
    <div className="app-bg min-h-screen">
      <Nav />

      {/* ── Sticky sub-header ──────────────────────────────────── */}
      <div className="sticky top-[60px] z-30 bg-white/90 backdrop-blur-xl border-b border-[rgba(31,41,55,0.07)] shadow-sm">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6">

          {/* Title row */}
          <div className="flex items-center justify-between gap-4 pt-3 pb-2 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                style={{ background:"linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                <BarChart2 className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold text-[#1F2937] leading-none">Layer 1 · Job Market Dashboard</h1>
                <p className="text-[10.5px] text-[#6B7280] mt-0.5">
                  {PLATFORM_STATS.total_jobs.toLocaleString()}+ jobs · {PLATFORM_STATS.cities_tracked} cities · updated just now
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[rgba(34,197,94,0.25)]"
                style={{ background:"rgba(34,197,94,0.08)" }}>
                <span className="live-dot" />
                <span className="text-[10.5px] font-extrabold text-[#16A34A] tracking-wide">LIVE</span>
              </div>
              <button className="p-1.5 rounded-xl hover:bg-[#5B7CFF]/10 text-[#5B7CFF] transition-all">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <Link href="/assess"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-[11px] font-bold transition-all hover:-translate-y-px"
                style={{ background:"linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                Assess My Risk
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Tab strip */}
          <div className="flex items-center gap-0.5 overflow-x-auto">
            {TABS.map(({ id, label, short, icon:Icon, color }) => {
              const on = tab === id
              return (
                <button key={id} onClick={() => setTab(id)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all whitespace-nowrap shrink-0 ${
                    on ? "border-current" : "border-transparent text-[#6B7280] hover:text-[#1F2937] hover:border-[rgba(31,41,55,0.15)]"
                  }`}
                  style={on ? { color, borderColor:color } : {}}>
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden">{short}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Desc strip ─────────────────────────────────────────── */}
      <div className="border-b border-[rgba(31,41,55,0.06)]" style={{ background:"rgba(91,124,255,0.03)" }}>
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-2">
          <p className="text-[11px] text-[#6B7280]">{active.desc}</p>
        </div>
      </div>

      {/* ── Content ────────────────────────────────────────────── */}
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-6 min-h-[calc(100vh-160px)]">
        {tab === "hiring"        && <TabA />}
        {tab === "skills"        && <TabB />}
        {tab === "vulnerability" && <TabC />}
      </div>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <div className="border-t border-[rgba(31,41,55,0.07)] bg-white/60 py-5 px-4 sm:px-6">
        <div className="max-w-[1480px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#6B7280]">
            Data updates every <span className="text-[#5B7CFF] font-bold">60 minutes</span>. Sources: Naukri · LinkedIn · 20+ Indian cities.
          </p>
          <div className="flex items-center gap-2">
            <Link href="/assess"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-bold transition-all hover:-translate-y-px"
              style={{ background:"linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
              <Shield className="w-3.5 h-3.5" />
              Get My Risk Score
            </Link>
            <Link href="/chat"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[rgba(31,41,55,0.10)] text-[#374151] text-xs font-medium hover:border-[#5B7CFF]/40 transition-all bg-white">
              Ask AI Advisor
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
