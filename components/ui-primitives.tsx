"use client"
import React from "react"
import { cn } from "@/lib/utils"
import type { AIVulnerabilityScore } from "@/lib/data"

// ─── StatCard ──────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  accent?: "electric" | "amber" | "crimson" | "emerald"
  className?: string
}
export function StatCard({ label, value, sub, accent = "electric", className }: StatCardProps) {
  const colorMap: Record<string, string> = {
    electric: "#5B7CFF",
    amber:    "#F59E0B",
    crimson:  "#F43F5E",
    emerald:  "#22C55E",
  }
  const color = colorMap[accent] ?? colorMap.electric
  return (
    <div className={cn("glass-card rounded-2xl p-4 flex flex-col gap-1 shadow-card", className)}>
      <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{label}</span>
      <span className="text-2xl font-extrabold font-mono tabular-nums" style={{ color }}>{value}</span>
      {sub && <span className="text-[10px] text-[#9CA3AF]">{sub}</span>}
    </div>
  )
}

// ─── SectionHeader ─────────────────────────────────────────────────────────
interface SectionHeaderProps {
  title: string
  subtitle?: string
  badge?: string
  className?: string
}
export function SectionHeader({ title, subtitle, badge, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {badge && (
        <span className="chip border-primary/30 text-primary bg-primary/5 w-fit">{badge}</span>
      )}
      <h2 className="text-lg font-semibold text-foreground text-balance">{title}</h2>
      {subtitle && <p className="text-xs text-muted-foreground text-pretty">{subtitle}</p>}
    </div>
  )
}

// ─── RiskBadge ─────────────────────────────────────────────────────────────
export function RiskBadge({ level }: { level: string }) {
  const styleMap: Record<string, React.CSSProperties> = {
    Low:      { color: "#16A34A", borderColor: "rgba(34,197,94,0.30)",  background: "rgba(34,197,94,0.09)"  },
    Medium:   { color: "#D97706", borderColor: "rgba(245,158,11,0.30)", background: "rgba(245,158,11,0.09)" },
    High:     { color: "#EA580C", borderColor: "rgba(234,88,12,0.30)",  background: "rgba(234,88,12,0.09)"  },
    Critical: { color: "#BE123C", borderColor: "rgba(244,63,94,0.30)",  background: "rgba(244,63,94,0.09)"  },
  }
  return (
    <span className="chip font-bold" style={styleMap[level] ?? styleMap.Medium}>{level}</span>
  )
}

// ─── PlatformBadge ─────────────────────────────────────────────────────────
export function PlatformBadge({ platform }: { platform: string }) {
  const styleMap: Record<string, React.CSSProperties> = {
    NPTEL:  { color: "#5B7CFF", borderColor: "rgba(91,124,255,0.30)",  background: "rgba(91,124,255,0.08)"  },
    SWAYAM: { color: "#16A34A", borderColor: "rgba(34,197,94,0.30)",   background: "rgba(34,197,94,0.08)"   },
    PMKVY:  { color: "#D97706", borderColor: "rgba(245,158,11,0.30)",  background: "rgba(245,158,11,0.08)"  },
  }
  const fallback: React.CSSProperties = { color: "#6B7280", borderColor: "rgba(31,41,55,0.12)" }
  return (
    <span className="chip text-[10px] font-bold" style={styleMap[platform] ?? fallback}>{platform}</span>
  )
}

// ─── CustomTooltip ─────────────────────────────────────────────────────────
export function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[rgba(31,41,55,0.10)] rounded-xl p-3 shadow-[0_4px_24px_rgba(91,124,255,0.12)] text-[11px]">
      <p className="text-[#1F2937] font-bold mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: entry.color }} />
          <span className="text-[#6B7280] capitalize">{entry.name}:</span>
          <span className="font-mono font-bold text-[#1F2937]">{entry.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

// ─── RiskScoreRing ─────────────────────────────────────────────────────────
interface RiskRingProps { score: number; level: string; size?: number }
export function RiskScoreRing({ score, level, size = 160 }: RiskRingProps) {
  const levelColors: Record<string, string> = {
    Low: "#22C55E", Medium: "#F59E0B", High: "#EA580C", Critical: "#F43F5E",
  }
  const color = levelColors[level] ?? "#F59E0B"
  const r = (size / 2) - 14
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(31,41,55,0.08)" strokeWidth={10} />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={10}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          className="risk-ring"
          style={{ filter: `drop-shadow(0 0 6px ${color}55)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        <span className="text-3xl font-extrabold font-mono tabular-nums" style={{ color }}>{score}</span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280]">{level}</span>
      </div>
    </div>
  )
}

// ─── ProgressBar ───────────────────────────────────────────────────────────
interface ProgressBarProps { value: number; color?: string; label?: string; sub?: string }
export function ProgressBar({ value, color = "#5B7CFF", label, sub }: ProgressBarProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {(label || sub) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-xs text-[#6B7280]">{label}</span>}
          {sub && <span className="text-xs font-mono font-bold" style={{ color }}>{sub}</span>}
        </div>
      )}
      <div className="prog-bar">
        <div className="prog-fill" style={{ width: `${Math.min(value, 100)}%`, background: color }} />
      </div>
    </div>
  )
}

// ─── VulnerabilityRow ──────────────────────────────────────────────────────
export function VulnerabilityRow({ entry, rank }: { entry: AIVulnerabilityScore; rank: number }) {
  const levelColors: Record<string, string> = {
    Low: "#22C55E", Medium: "#F59E0B", High: "#EA580C", Critical: "#F43F5E",
  }
  const color = levelColors[entry.level]
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[rgba(31,41,55,0.06)] last:border-0 hover:bg-[#5B7CFF]/[0.02] transition-colors">
      <span className="text-[11px] font-mono text-[#9CA3AF] w-5 text-right">{rank}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-[#1F2937] truncate">{entry.role}</span>
          <RiskBadge level={entry.level} />
        </div>
        <span className="text-[10px] text-[#9CA3AF]">{entry.city} · {entry.sector}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-20 hidden sm:block">
          <div className="prog-bar">
            <div className="prog-fill" style={{ width: `${entry.score}%`, background: color }} />
          </div>
        </div>
        <span className="text-sm font-extrabold font-mono w-8 text-right" style={{ color }}>{entry.score}</span>
      </div>
    </div>
  )
}

// ─── LiveTag ───────────────────────────────────────────────────────────────
export function LiveTag() {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[rgba(34,197,94,0.25)]"
      style={{ background: "rgba(34,197,94,0.08)" }}>
      <span className="live-dot" />
      <span className="text-[10.5px] font-extrabold text-[#16A34A] tracking-wide">LIVE</span>
    </div>
  )
}
