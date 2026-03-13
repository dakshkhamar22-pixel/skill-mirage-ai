"use client"
import { useState } from "react"
import Nav from "@/components/nav"
import TabA from "@/components/dashboard/tab-a-hiring"
import TabB from "@/components/dashboard/tab-b-skills"
import TabC from "@/components/dashboard/tab-c-vulnerability"
import { BarChart2, BookOpen, Shield } from "lucide-react"
import { cn } from "@/lib/utils"
import { LiveTag } from "@/components/ui-primitives"
import { useDataset } from "@/lib/useDataset"

const TABS = [
  { id: "hiring",        label: "Hiring Trends",       icon: BarChart2, short: "Trends" },
  { id: "skills",        label: "Skills Intelligence", icon: BookOpen,  short: "Skills" },
  { id: "vulnerability", label: "AI Vulnerability",    icon: Shield,    short: "Vulnerability" },
]

export default function DashboardPage() {
  const [tab, setTab] = useState("hiring")
  const { data, loading } = useDataset()

  const totalJobs = data?.all.total_active_jobs ?? 0
  const cityCount = data?.all.jobs_by_city.length ?? 0
  const jobLabel  = loading
    ? "Loading dataset…"
    : `${totalJobs.toLocaleString("en-IN")} jobs · ${cityCount} cities · live CSV`

  return (
    <>
      <Nav />
      <main className="min-h-screen pt-14 bg-background">

        {/* ── Page header ────────────────────────────────────────── */}
        <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-14 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">

            {/* Title row */}
            <div className="flex items-center justify-between py-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BarChart2 className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h1 className="text-sm font-semibold text-foreground">Job Market Intelligence</h1>
                  <p className="text-[11px] text-muted-foreground">{jobLabel}</p>
                </div>
              </div>
              <LiveTag />
            </div>

            {/* Tab strip */}
            <div className="flex items-center gap-1 -mb-px">
              {TABS.map(({ id, label, icon: Icon, short }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap",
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

        {/* ── Tab content ────────────────────────────────────────── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {tab === "hiring"        && <TabA />}
          {tab === "skills"        && <TabB />}
          {tab === "vulnerability" && <TabC />}
        </div>
      </main>
    </>
  )
}
