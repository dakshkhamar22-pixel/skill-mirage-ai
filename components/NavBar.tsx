"use client"

import { useState } from "react"
import { Brain, BarChart3, Users, Menu, X, Zap, Bell } from "lucide-react"
import { PLATFORM_STATS } from "@/lib/data"

interface NavBarProps {
  activeSection: "hero" | "dashboard" | "worker" | "employer"
  onNavigate: (section: "hero" | "dashboard" | "worker" | "employer") => void
}

export default function NavBar({ activeSection, onNavigate }: NavBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const links = [
    { id: "dashboard" as const, label: "Job Intelligence",  icon: BarChart3 },
    { id: "worker"    as const, label: "My AI Risk",        icon: Brain      },
    { id: "employer"  as const, label: "Employer View",     icon: Users      },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border" style={{ background: "rgba(8,12,20,0.92)", backdropFilter: "blur(20px)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => onNavigate("hero")}
          className="flex items-center gap-2 group"
        >
          <div className="relative w-8 h-8 rounded-lg flex items-center justify-center glow-electric" style={{ background: "rgba(0,212,255,0.15)", border: "1px solid rgba(0,212,255,0.4)" }}>
            <Zap size={16} className="text-primary" />
          </div>
          <div className="hidden sm:block">
            <span className="font-bold text-sm text-foreground tracking-tight">SKILLS MIRAGE</span>
            <span className="block text-[10px] text-muted-foreground leading-none tracking-widest uppercase">India Workforce Intelligence</span>
          </div>
        </button>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeSection === id
                  ? "text-primary bg-primary/10 border border-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Live indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: "rgba(0,214,143,0.1)", border: "1px solid rgba(0,214,143,0.2)" }}>
            <span className="w-2 h-2 rounded-full bg-emerald-400 live-pulse" style={{ backgroundColor: "#00d68f" }} />
            <span className="text-[11px] font-semibold text-emerald-400" style={{ color: "#00d68f" }}>LIVE</span>
            <span className="text-[11px] text-muted-foreground">{PLATFORM_STATS.last_updated}</span>
          </div>

          {/* Bell */}
          <button className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
          </button>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            onClick={() => setMobileOpen(v => !v)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border" style={{ background: "rgba(8,12,20,0.97)" }}>
          <div className="px-4 py-3 space-y-1">
            {links.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { onNavigate(id); setMobileOpen(false) }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeSection === id
                    ? "text-primary bg-primary/10 border border-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
