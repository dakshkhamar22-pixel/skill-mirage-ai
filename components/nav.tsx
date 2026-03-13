"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart2, BookOpen, MessageSquare, Shield, Zap,
  Home, Menu, X, ChevronDown, RefreshCw, Clock,
  Activity, Database, Cpu, CheckCircle2, Navigation,
} from "lucide-react"

const NAV_TABS = [
  { href: "/",                  label: "Home",                    icon: Home },
  { href: "/layer1",            label: "Layer 1 Dashboard",       icon: BarChart2 },
  { href: "/assess",            label: "Layer 2 Worker Engine",   icon: Shield },
  { href: "/career-dashboard",  label: "Career Dashboard",        icon: Zap },
  { href: "/career-gps",        label: "Career GPS",              icon: Navigation },
  { href: "/reskill",           label: "Reskill Path",            icon: BookOpen },
  { href: "/chat",              label: "AI Advisor",              icon: MessageSquare },
]

const CITIES = [
  "All India","Bengaluru","Mumbai","Delhi NCR","Hyderabad","Pune","Chennai",
  "Kolkata","Ahmedabad","Jaipur","Indore","Lucknow","Kochi","Chandigarh",
  "Nagpur","Surat","Coimbatore","Bhopal","Mysuru","Visakhapatnam","Patna",
]

export default function Nav() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [city, setCity] = useState("All India")
  const [showCity, setShowCity] = useState(false)
  const [showPipeline, setShowPipeline] = useState(false)
  const [secs, setSecs] = useState(14)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setSecs(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 4)
    window.addEventListener("scroll", fn)
    return () => window.removeEventListener("scroll", fn)
  }, [])

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl border-b border-[rgba(31,41,55,0.07)] shadow-[0_2px_24px_rgba(91,124,255,0.09)]"
            : "bg-white/70 backdrop-blur-md"
        }`}
      >
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 h-[60px] flex items-center gap-3">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 mr-1">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-md shrink-0"
              style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block leading-none">
              <div className="text-sm font-extrabold text-[#1F2937]">
                Skills<span className="text-[#5B7CFF]">Mirage</span>
              </div>
              <div className="text-[9.5px] text-[#6B7280] hidden lg:block mt-0.5">
                From market signals to reskilling — in real time
              </div>
            </div>
          </Link>

          {/* Center tabs */}
          <nav className="hidden md:flex flex-1 items-center justify-center">
            <div className="flex items-center gap-0.5 bg-white/80 rounded-2xl px-1.5 py-1.5 border border-[rgba(31,41,55,0.07)] shadow-sm">
              {NAV_TABS.map(({ href, label, icon: Icon }) => {
                const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
                return (
                  <Link key={href} href={href}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11.5px] font-semibold transition-all duration-200 whitespace-nowrap ${
                      active
                        ? "text-white shadow-[0_2px_12px_rgba(91,124,255,0.35)]"
                        : "text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F3F0FF]"
                    }`}
                    style={active ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden lg:inline">{label}</span>
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2 ml-auto md:ml-0 shrink-0">
            {/* City selector */}
            <div className="relative hidden lg:block">
              <button
                onClick={() => { setShowCity(v => !v); setShowPipeline(false) }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[rgba(31,41,55,0.09)] text-[11px] font-semibold text-[#1F2937] hover:border-[#5B7CFF]/40 transition-all shadow-sm"
              >
                <span className="text-[#5B7CFF]">{city}</span>
                <ChevronDown className="w-3 h-3 text-[#6B7280]" />
              </button>
              {showCity && (
                <div className="absolute top-full right-0 mt-2 w-44 bg-white rounded-2xl border border-[rgba(31,41,55,0.08)] shadow-[0_8px_40px_rgba(91,124,255,0.13)] z-50 overflow-hidden">
                  <div className="p-1.5 max-h-60 overflow-y-auto">
                    {CITIES.map(c => (
                      <button key={c} onClick={() => { setCity(c); setShowCity(false) }}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-[11px] transition-all ${
                          c === city ? "bg-[#5B7CFF]/10 text-[#5B7CFF] font-bold" : "text-[#374151] hover:bg-[#F3F0FF]"
                        }`}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Live badge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[rgba(34,197,94,0.25)]"
              style={{ background: "rgba(34,197,94,0.08)" }}>
              <span className="live-dot" />
              <span className="text-[10.5px] font-extrabold text-[#16A34A] tracking-wide">LIVE</span>
            </div>

            {/* Timer + refresh */}
            <div className="hidden sm:flex items-center gap-1 text-[10px] text-[#9CA3AF]">
              <Clock className="w-3 h-3" />
              <span>{secs}s ago</span>
              <button onClick={() => setSecs(0)}
                className="p-1 rounded-lg hover:bg-[#5B7CFF]/10 text-[#5B7CFF] transition-all">
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>

            {/* Pipeline widget */}
            <div className="relative hidden xl:block">
              <button
                onClick={() => { setShowPipeline(v => !v); setShowCity(false) }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[rgba(31,41,55,0.09)] text-[11px] font-medium text-[#374151] hover:border-[#5B7CFF]/40 transition-all shadow-sm"
              >
                <Activity className="w-3.5 h-3.5 text-[#5B7CFF]" />
                Pipeline
              </button>
              {showPipeline && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-2xl border border-[rgba(31,41,55,0.08)] shadow-[0_8px_40px_rgba(91,124,255,0.14)] z-50 p-4">
                  <div className="text-[11px] font-bold text-[#1F2937] mb-3 flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-[#5B7CFF]" />
                    Live Pipeline Status
                  </div>
                  {[
                    { label: "Scraper",     icon: Database, status: "Running",  detail: "Naukri + LinkedIn · 2 sources", color: "#22C55E" },
                    { label: "Indexer",     icon: Cpu,      status: "Updated",  detail: "48,240 records processed",       color: "#5B7CFF" },
                    { label: "Risk Engine", icon: Shield,   status: "Ready",    detail: "Last computed: 2m ago",           color: "#7C3AED" },
                  ].map(({ label, icon: Icon, status, detail, color }) => (
                    <div key={label} className="flex items-center gap-2.5 py-2.5 border-b border-[rgba(31,41,55,0.05)] last:border-0">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: `${color}18` }}>
                        <Icon className="w-3.5 h-3.5" style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-semibold text-[#1F2937]">{label}</div>
                        <div className="text-[9.5px] text-[#9CA3AF] truncate">{detail}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-3 h-3" style={{ color }} />
                        <span className="text-[10px] font-bold" style={{ color }}>{status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button className="md:hidden p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F0FF] transition-all"
              onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[rgba(31,41,55,0.07)] bg-white/95 backdrop-blur-xl px-4 py-3 flex flex-col gap-1">
            {NAV_TABS.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
              return (
                <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active ? "text-white" : "text-[#6B7280] hover:bg-[#F3F0FF] hover:text-[#1F2937]"
                  }`}
                  style={active ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}>
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              )
            })}
          </div>
        )}
      </header>

      {/* Click-away */}
      {(showCity || showPipeline) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowCity(false); setShowPipeline(false) }} />
      )}
    </>
  )
}
