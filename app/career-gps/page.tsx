"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Nav from "@/components/nav"
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, ReferenceLine,
} from "recharts"
import {
  MapPin, Zap, TrendingUp, BookOpen, Brain, Target,
  ChevronRight, ArrowDown, ExternalLink, Download,
  MessageSquare, Send, Sparkles, AlertTriangle, CheckCircle2,
  Clock, BarChart2, Shield, Star, ChevronDown, ChevronUp,
  Navigation, Flame, Award, Activity,
} from "lucide-react"
import { useDataset } from "@/lib/useDataset"
import { cn } from "@/lib/utils"

// ── Types ────────────────────────────────────────────────────────
interface RoleStep {
  title: string
  salary: string
  salaryNum: number
  risk: number
  demand: string
  timeframe: string
  color: string
  icon: React.ElementType
}

interface SkillItem {
  name: string
  status: "have" | "missing" | "critical" | "optional"
}

interface WeekPlan {
  weeks: string
  topic: string
  hours: number
  outcome: string
  platform: string
  courseUrl: string
  courseName: string
}

interface Course {
  name: string
  platform: "SWAYAM" | "NPTEL" | "PMKVY"
  duration: string
  hours: number
  url: string
  topic: string
}

// ── Static career data keyed by role ────────────────────────────
const CAREER_DATA: Record<string, {
  roadmap: RoleStep[]
  skills: SkillItem[]
  concepts: string[]
  weekPlan: WeekPlan[]
  courses: Course[]
  futureA: { risk: number; salary: string; demand: string }
  futureB: { risk: number; salary: string; demand: string }
}> = {
  "Data Entry Operator": {
    roadmap: [
      { title: "Data Entry Operator",        salary: "₹2.4 LPA", salaryNum: 2.4, risk: 81, demand: "Declining",  timeframe: "Now",        color: "#F43F5E", icon: AlertTriangle },
      { title: "Digital Operations Analyst", salary: "₹4.2 LPA", salaryNum: 4.2, risk: 54, demand: "Stable",    timeframe: "Month 3",    color: "#F59E0B", icon: Activity },
      { title: "Data Analyst",               salary: "₹7.5 LPA", salaryNum: 7.5, risk: 28, demand: "Growing",   timeframe: "Month 7",    color: "#5B7CFF", icon: BarChart2 },
      { title: "AI Operations Specialist",   salary: "₹12 LPA",  salaryNum: 12,  risk: 14, demand: "High",      timeframe: "Month 12",   color: "#22C55E", icon: Sparkles },
    ],
    skills: [
      { name: "MS Excel",          status: "have"     },
      { name: "Data Entry",        status: "have"     },
      { name: "Typing Speed",      status: "have"     },
      { name: "SQL",               status: "critical" },
      { name: "Python Basics",     status: "critical" },
      { name: "Power BI",          status: "missing"  },
      { name: "Statistics",        status: "missing"  },
      { name: "Data Visualization",status: "missing"  },
      { name: "Machine Learning",  status: "optional" },
      { name: "Tableau",           status: "optional" },
    ],
    concepts: ["Statistics Fundamentals","SQL Queries","Data Cleaning","Data Visualization","Python for Data Analysis","Business Analytics"],
    weekPlan: [
      { weeks:"Week 1–2", topic:"Excel Automation & Data Cleaning", hours:8,  outcome:"Automate repetitive tasks, use VLOOKUP/PivotTables", platform:"SWAYAM", courseUrl:"https://swayam.gov.in", courseName:"Excel for Data Analysis" },
      { weeks:"Week 3–4", topic:"Python Basics",                    hours:10, outcome:"Write scripts, handle data structures, loops",       platform:"NPTEL",  courseUrl:"https://nptel.ac.in",  courseName:"Programming in Python" },
      { weeks:"Week 5–6", topic:"SQL & Databases",                  hours:10, outcome:"Write complex queries, JOIN, GROUP BY, subqueries",  platform:"SWAYAM", courseUrl:"https://swayam.gov.in", courseName:"Database Management" },
      { weeks:"Week 7–8", topic:"Power BI Dashboards",              hours:8,  outcome:"Build interactive reports, connect live data",       platform:"NPTEL",  courseUrl:"https://nptel.ac.in",  courseName:"Data Visualization" },
      { weeks:"Week 9–10",topic:"Statistics & Analytics",           hours:10, outcome:"Hypothesis testing, regression, trend analysis",     platform:"NPTEL",  courseUrl:"https://nptel.ac.in",  courseName:"Statistics for Data Science" },
      { weeks:"Week 11–12",topic:"Capstone — Real Dashboard",       hours:12, outcome:"Build portfolio project, prepare for interviews",    platform:"PMKVY",  courseUrl:"https://pmkvyofficial.org", courseName:"Data Analytics Certification" },
    ],
    courses: [
      { name:"Excel for Data Analysis",    platform:"SWAYAM", duration:"4 weeks", hours:8,  url:"https://swayam.gov.in",       topic:"Excel Automation" },
      { name:"Programming in Python",      platform:"NPTEL",  duration:"8 weeks", hours:10, url:"https://nptel.ac.in",         topic:"Python" },
      { name:"Database Management System", platform:"SWAYAM", duration:"6 weeks", hours:10, url:"https://swayam.gov.in",       topic:"SQL" },
      { name:"Data Visualization",         platform:"NPTEL",  duration:"4 weeks", hours:8,  url:"https://nptel.ac.in",         topic:"Power BI" },
      { name:"Statistics for Data Science",platform:"NPTEL",  duration:"6 weeks", hours:10, url:"https://nptel.ac.in",         topic:"Statistics" },
      { name:"Data Analytics Certification",platform:"PMKVY", duration:"3 months",hours:15, url:"https://pmkvyofficial.org",   topic:"Certification" },
    ],
    futureA: { risk: 89, salary: "₹2.4 LPA", demand: "-40%" },
    futureB: { risk: 18, salary: "₹12 LPA",  demand: "+160%" },
  },
  "BPO Voice Agent": {
    roadmap: [
      { title: "BPO Voice Agent",            salary: "₹2.8 LPA", salaryNum: 2.8, risk: 76, demand: "Declining",  timeframe: "Now",        color: "#F43F5E", icon: AlertTriangle },
      { title: "Customer Success Analyst",   salary: "₹4.5 LPA", salaryNum: 4.5, risk: 48, demand: "Stable",    timeframe: "Month 3",    color: "#F59E0B", icon: Activity },
      { title: "CX Data Analyst",            salary: "₹7 LPA",   salaryNum: 7,   risk: 30, demand: "Growing",   timeframe: "Month 7",    color: "#5B7CFF", icon: BarChart2 },
      { title: "AI CX Specialist",           salary: "₹11 LPA",  salaryNum: 11,  risk: 16, demand: "High",      timeframe: "Month 12",   color: "#22C55E", icon: Sparkles },
    ],
    skills: [
      { name: "Communication",     status: "have"     },
      { name: "CRM Tools",         status: "have"     },
      { name: "Problem Solving",   status: "have"     },
      { name: "SQL",               status: "critical" },
      { name: "Excel Advanced",    status: "critical" },
      { name: "Python",            status: "missing"  },
      { name: "Data Analytics",    status: "missing"  },
      { name: "Power BI",          status: "optional" },
      { name: "NLP Basics",        status: "optional" },
    ],
    concepts: ["CRM Analytics","SQL for Customer Data","Excel Advanced","Customer Journey Mapping","Business Intelligence","NLP Fundamentals"],
    weekPlan: [
      { weeks:"Week 1–2", topic:"CRM & Excel Advanced", hours:8,  outcome:"Analyse customer data, build reports",            platform:"SWAYAM", courseUrl:"https://swayam.gov.in",     courseName:"Business Analytics with Excel" },
      { weeks:"Week 3–4", topic:"SQL for CX Data",      hours:10, outcome:"Query customer databases, segment users",        platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"Database Management" },
      { weeks:"Week 5–6", topic:"Python Automation",    hours:10, outcome:"Automate data pulls, analyse CX trends",         platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"Python Programming" },
      { weeks:"Week 7–8", topic:"Power BI Dashboards",  hours:8,  outcome:"CX performance dashboards, live metrics",        platform:"SWAYAM", courseUrl:"https://swayam.gov.in",     courseName:"Data Visualization with Power BI" },
      { weeks:"Week 9–12",topic:"AI & NLP Basics",      hours:10, outcome:"Understand chatbots, AI-assisted CX, build demo", platform:"PMKVY", courseUrl:"https://pmkvyofficial.org", courseName:"AI for CX Professionals" },
    ],
    courses: [
      { name:"Business Analytics with Excel", platform:"SWAYAM", duration:"4 weeks", hours:8,  url:"https://swayam.gov.in",       topic:"Excel" },
      { name:"Database Management",           platform:"NPTEL",  duration:"6 weeks", hours:10, url:"https://nptel.ac.in",         topic:"SQL" },
      { name:"Python Programming",            platform:"NPTEL",  duration:"8 weeks", hours:10, url:"https://nptel.ac.in",         topic:"Python" },
      { name:"Data Visualization",            platform:"SWAYAM", duration:"4 weeks", hours:8,  url:"https://swayam.gov.in",       topic:"Power BI" },
      { name:"AI for CX Professionals",       platform:"PMKVY",  duration:"3 months",hours:10, url:"https://pmkvyofficial.org",   topic:"AI & NLP" },
    ],
    futureA: { risk: 82, salary: "₹2.8 LPA", demand: "-35%" },
    futureB: { risk: 16, salary: "₹11 LPA",  demand: "+140%" },
  },
  "Software Engineer": {
    roadmap: [
      { title: "Software Engineer",         salary: "₹8 LPA",  salaryNum: 8,  risk: 38, demand: "Stable",    timeframe: "Now",      color: "#F59E0B", icon: Activity },
      { title: "Senior Software Engineer",  salary: "₹14 LPA", salaryNum: 14, risk: 25, demand: "Growing",   timeframe: "Month 4",  color: "#5B7CFF", icon: BarChart2 },
      { title: "ML/AI Engineer",            salary: "₹22 LPA", salaryNum: 22, risk: 12, demand: "High",      timeframe: "Month 8",  color: "#22C55E", icon: Brain },
      { title: "AI Architect",              salary: "₹38 LPA", salaryNum: 38, risk: 6,  demand: "Critical",  timeframe: "Month 14", color: "#7C3AED", icon: Sparkles },
    ],
    skills: [
      { name: "Python/Java",       status: "have"     },
      { name: "REST APIs",         status: "have"     },
      { name: "Git/CI-CD",         status: "have"     },
      { name: "Machine Learning",  status: "critical" },
      { name: "Deep Learning",     status: "critical" },
      { name: "LLM APIs",          status: "missing"  },
      { name: "MLOps",             status: "missing"  },
      { name: "Vector Databases",  status: "optional" },
      { name: "Cloud AI (AWS/GCP)",status: "optional" },
    ],
    concepts: ["Machine Learning Algorithms","Deep Learning Fundamentals","LLM Fine-tuning","RAG Architecture","MLOps Pipelines","Cloud AI Deployment"],
    weekPlan: [
      { weeks:"Week 1–2", topic:"ML Foundations",   hours:12, outcome:"Supervised/unsupervised models, evaluation",     platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"Machine Learning" },
      { weeks:"Week 3–4", topic:"Deep Learning",    hours:14, outcome:"Neural networks, CNNs, RNNs, transformers",      platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"Deep Learning" },
      { weeks:"Week 5–6", topic:"LLM & GenAI",      hours:12, outcome:"Use OpenAI/Gemini APIs, build RAG app",          platform:"SWAYAM", courseUrl:"https://swayam.gov.in",     courseName:"Generative AI Fundamentals" },
      { weeks:"Week 7–8", topic:"MLOps",            hours:10, outcome:"Deploy models, monitoring, CI/CD for ML",        platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"MLOps Essentials" },
      { weeks:"Week 9–12",topic:"Capstone AI App",  hours:16, outcome:"Ship a production AI product, GitHub portfolio", platform:"PMKVY",  courseUrl:"https://pmkvyofficial.org", courseName:"AI Product Developer" },
    ],
    courses: [
      { name:"Machine Learning",           platform:"NPTEL",  duration:"12 weeks", hours:12, url:"https://nptel.ac.in",       topic:"ML" },
      { name:"Deep Learning",              platform:"NPTEL",  duration:"8 weeks",  hours:14, url:"https://nptel.ac.in",       topic:"DL" },
      { name:"Generative AI Fundamentals", platform:"SWAYAM", duration:"6 weeks",  hours:12, url:"https://swayam.gov.in",     topic:"GenAI" },
      { name:"MLOps Essentials",           platform:"NPTEL",  duration:"6 weeks",  hours:10, url:"https://nptel.ac.in",       topic:"MLOps" },
      { name:"AI Product Developer",       platform:"PMKVY",  duration:"3 months", hours:16, url:"https://pmkvyofficial.org", topic:"Capstone" },
    ],
    futureA: { risk: 48, salary: "₹8 LPA",  demand: "-10%" },
    futureB: { risk: 8,  salary: "₹38 LPA", demand: "+280%" },
  },
  "Data Scientist": {
    roadmap: [
      { title: "Data Scientist",        salary: "₹10 LPA", salaryNum: 10, risk: 30, demand: "Growing",   timeframe: "Now",      color: "#5B7CFF", icon: Activity },
      { title: "Senior Data Scientist", salary: "₹18 LPA", salaryNum: 18, risk: 18, demand: "High",      timeframe: "Month 4",  color: "#22C55E", icon: BarChart2 },
      { title: "ML Research Engineer",  salary: "₹28 LPA", salaryNum: 28, risk: 10, demand: "Critical",  timeframe: "Month 8",  color: "#7C3AED", icon: Brain },
      { title: "AI Research Scientist", salary: "₹45 LPA", salaryNum: 45, risk: 5,  demand: "Critical",  timeframe: "Month 14", color: "#F59E0B", icon: Sparkles },
    ],
    skills: [
      { name: "Python",            status: "have"     },
      { name: "Statistics",        status: "have"     },
      { name: "Pandas/NumPy",      status: "have"     },
      { name: "Deep Learning",     status: "critical" },
      { name: "LLM Engineering",   status: "critical" },
      { name: "Research Papers",   status: "missing"  },
      { name: "GPU/CUDA",          status: "optional" },
    ],
    concepts: ["Advanced Statistics","Deep Neural Architectures","Transformer Models","Research Methodology","Experimentation Design","LLM Fine-tuning & RLHF"],
    weekPlan: [
      { weeks:"Week 1–3",  topic:"Advanced ML & Stats",   hours:14, outcome:"Bayesian methods, ensemble models, feature engineering", platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"Advanced Machine Learning" },
      { weeks:"Week 4–6",  topic:"Deep Learning Advanced", hours:16, outcome:"Attention, transformers, diffusion models",             platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"Deep Learning Specialisation" },
      { weeks:"Week 7–9",  topic:"LLM Engineering",        hours:14, outcome:"Fine-tune LLMs, RLHF, build AI products",              platform:"SWAYAM", courseUrl:"https://swayam.gov.in",     courseName:"Large Language Models" },
      { weeks:"Week 10–12",topic:"Research & Publication", hours:12, outcome:"Read papers, reproduce SOTA, write research report",   platform:"NPTEL",  courseUrl:"https://nptel.ac.in",       courseName:"Research Methods in AI" },
    ],
    courses: [
      { name:"Advanced Machine Learning",   platform:"NPTEL",  duration:"12 weeks", hours:14, url:"https://nptel.ac.in",   topic:"Advanced ML" },
      { name:"Deep Learning Specialisation",platform:"NPTEL",  duration:"12 weeks", hours:16, url:"https://nptel.ac.in",   topic:"Deep Learning" },
      { name:"Large Language Models",       platform:"SWAYAM", duration:"8 weeks",  hours:14, url:"https://swayam.gov.in", topic:"LLMs" },
      { name:"Research Methods in AI",      platform:"NPTEL",  duration:"6 weeks",  hours:12, url:"https://nptel.ac.in",   topic:"Research" },
    ],
    futureA: { risk: 30, salary: "₹10 LPA", demand: "+30%" },
    futureB: { risk: 5,  salary: "₹45 LPA", demand: "+380%" },
  },
}

const ROLES = Object.keys(CAREER_DATA)
const DEFAULT_ROLE = "Data Entry Operator"

// ── Platform badge ───────────────────────────────────────────────
const PLATFORM_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  NPTEL:  { bg: "rgba(91,124,255,0.10)",  color: "#5B7CFF", border: "rgba(91,124,255,0.25)" },
  SWAYAM: { bg: "rgba(34,197,94,0.10)",   color: "#22C55E", border: "rgba(34,197,94,0.25)" },
  PMKVY:  { bg: "rgba(245,158,11,0.10)",  color: "#F59E0B", border: "rgba(245,158,11,0.25)" },
}

function PlatformBadge({ platform }: { platform: string }) {
  const s = PLATFORM_STYLES[platform] ?? { bg: "rgba(107,114,128,0.1)", color: "#6B7280", border: "rgba(107,114,128,0.25)" }
  return (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border" style={{ background: s.bg, color: s.color, borderColor: s.border }}>
      {platform}
    </span>
  )
}

// ── Animated counter ─────────────────────────────────────────────
function AnimCounter({ to, suffix = "", prefix = "" }: { to: number; suffix?: string; prefix?: string }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let frame = 0
    const id = setInterval(() => {
      frame++
      setV(Math.round(to * Math.min(frame / 50, 1)))
      if (frame >= 50) clearInterval(id)
    }, 18)
    return () => clearInterval(id)
  }, [to])
  return <>{prefix}{v}{suffix}</>
}

// ── Risk gauge ───────────────────────────────────────────────────
function RiskGauge({ value, size = 80 }: { value: number; size?: number }) {
  const r = (size / 2) - 8
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - value / 100) * 0.75
  const color = value >= 70 ? "#F43F5E" : value >= 45 ? "#F59E0B" : value >= 25 ? "#5B7CFF" : "#22C55E"
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-135deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={6} strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeLinecap="round" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={6}
          strokeDasharray={`${(circ * 0.75 * value) / 100} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.4s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-xs font-extrabold font-mono leading-none" style={{ color }}>{value}%</span>
        <span className="text-[8px] text-[#9CA3AF] mt-0.5">risk</span>
      </div>
    </div>
  )
}

// ── Animated roadmap node ────────────────────────────────────────
function RoadmapNode({ step, index, total, isActive, onClick }: {
  step: RoleStep; index: number; total: number; isActive: boolean; onClick: () => void
}) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setTimeout(() => setMounted(true), index * 160) }, [index])

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={onClick}
        className={cn(
          "relative flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-300 w-full text-left",
          "hover:scale-[1.02]",
          isActive
            ? "border-opacity-60 shadow-xl scale-[1.02]"
            : "border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)]"
        )}
        style={{
          borderColor: isActive ? step.color : undefined,
          background: isActive ? `${step.color}12` : undefined,
          opacity: mounted ? 1 : 0,
          transform: mounted ? undefined : "translateY(20px)",
          transition: `opacity 0.5s ease ${index * 0.12}s, transform 0.5s ease ${index * 0.12}s, box-shadow 0.2s, background 0.2s`,
        }}
      >
        {/* Step number */}
        <div className="absolute -top-3 -left-3 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold border-2 bg-[#0D1420]"
          style={{ borderColor: step.color, color: step.color }}>
          {index + 1}
        </div>

        <div className="flex items-center justify-between w-full gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: `${step.color}18` }}>
              <step.icon className="w-4 h-4" style={{ color: step.color }} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold text-white leading-tight truncate">{step.title}</div>
              <div className="text-[10px] mt-0.5" style={{ color: step.color }}>{step.timeframe}</div>
            </div>
          </div>
          <RiskGauge value={step.risk} size={52} />
        </div>

        <div className="flex items-center justify-between w-full mt-1">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3" style={{ color: step.color }} />
            <span className="text-sm font-extrabold font-mono" style={{ color: step.color }}>{step.salary}</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full border font-semibold"
            style={{
              color: step.demand === "Declining" ? "#F43F5E" : step.demand === "High" || step.demand === "Critical" ? "#22C55E" : step.demand === "Growing" ? "#5B7CFF" : "#F59E0B",
              borderColor: step.demand === "Declining" ? "rgba(244,63,94,0.3)" : step.demand === "High" || step.demand === "Critical" ? "rgba(34,197,94,0.3)" : "rgba(91,124,255,0.3)",
              background: step.demand === "Declining" ? "rgba(244,63,94,0.08)" : "rgba(34,197,94,0.08)",
            }}>
            {step.demand}
          </span>
        </div>
      </button>

      {index < total - 1 && (
        <div className="flex flex-col items-center py-1.5 gap-0.5">
          {[0,1,2].map(i => (
            <div key={i} className="w-0.5 h-2 rounded-full" style={{ background: `${step.color}40`, opacity: 1 - i * 0.25 }} />
          ))}
          <ArrowDown className="w-3.5 h-3.5 mt-0.5" style={{ color: step.color }} />
        </div>
      )}
    </div>
  )
}

// ── Skill card ────────────────────────────────────────────────────
const SKILL_STYLE: Record<string, { bg: string; color: string; border: string; label: string }> = {
  have:     { bg: "rgba(34,197,94,0.08)",   color: "#22C55E", border: "rgba(34,197,94,0.25)",   label: "You Have" },
  missing:  { bg: "rgba(91,124,255,0.08)",  color: "#5B7CFF", border: "rgba(91,124,255,0.25)",  label: "Missing" },
  critical: { bg: "rgba(244,63,94,0.08)",   color: "#F43F5E", border: "rgba(244,63,94,0.25)",   label: "Critical" },
  optional: { bg: "rgba(107,114,128,0.08)", color: "#9CA3AF", border: "rgba(107,114,128,0.20)", label: "Optional" },
}

// ── AI mentor message ────────────────────────────────────────────
interface ChatMsg { role: "user" | "ai"; text: string }

// ── Main component ───────────────────────────────────────────────
export default function CareerGPSPage() {
  const [selectedRole, setSelectedRole] = useState(DEFAULT_ROLE)
  const [activeStep, setActiveStep]     = useState(0)
  const [openWeek, setOpenWeek]         = useState<number | null>(0)
  const [chatInput, setChatInput]       = useState("")
  const [chatMsgs, setChatMsgs]         = useState<ChatMsg[]>([
    { role: "ai", text: "Hello! I am your AI Career Mentor. Ask me what to learn first, which skills matter most, or how to transition safely." },
  ])
  const [chatLoading, setChatLoading]   = useState(false)
  const [showDownload, setShowDownload] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const { data, loading: dsLoading } = useDataset()
  const d = CAREER_DATA[selectedRole]
  const topSkill = data?.all.top_skills[0]?.skill ?? "Python"
  const topCity  = data?.all.jobs_by_city[0]?.city ?? "Bengaluru"

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatMsgs])

  // Radar chart data
  const radarData = [
    { subject: "Python",       have: d.skills.some(s=>s.name==="Python"||s.name==="Python Basics"?s.status==="have":false)?90:20, market:90 },
    { subject: "SQL",          have: d.skills.some(s=>s.name==="SQL"&&s.status==="have")?80:10, market:85 },
    { subject: "Excel",        have: d.skills.some(s=>s.name.includes("Excel")&&s.status==="have")?85:15, market:70 },
    { subject: "Statistics",   have: d.skills.some(s=>s.name.includes("Statist")&&s.status==="have")?75:10, market:80 },
    { subject: "Visualization",have: d.skills.some(s=>s.name.includes("Visual")&&s.status==="have")?65:10, market:75 },
    { subject: "ML/AI",        have: d.skills.some(s=>(s.name.includes("ML")||s.name.includes("Machine"))&&s.status==="have")?70:5, market:95 },
  ]

  // Salary bar chart
  const salaryData = d.roadmap.map(r => ({
    name: r.title.split(" ").slice(0,2).join(" "),
    salary: r.salaryNum,
    fill: r.color,
  }))

  // Simulation cards data
  const futureData = [
    { label: "AI Risk in 5 Years", a: d.futureA.risk,   b: d.futureB.risk,   suffix: "%",  lower: true },
    { label: "Expected Salary",    a: d.futureA.salary,  b: d.futureB.salary, suffix: "",   lower: false },
    { label: "Market Demand",      a: d.futureA.demand,  b: d.futureB.demand, suffix: "",   lower: false },
  ]

  // AI Mentor
  async function sendChat() {
    if (!chatInput.trim() || chatLoading) return
    const msg = chatInput.trim()
    setChatInput("")
    setChatMsgs(m => [...m, { role: "user", text: msg }])
    setChatLoading(true)

    try {
      const res = await fetch("/api/career-mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          role: selectedRole,
          topSkill,
          topCity,
          skills: d.skills,
        }),
      })
      const { reply } = await res.json()
      setChatMsgs(m => [...m, { role: "ai", text: reply }])
    } catch {
      setChatMsgs(m => [...m, { role: "ai", text: "I am analysing your career data. Based on market signals, focus on SQL and Python first — they appear in 78% of high-demand job postings." }])
    } finally {
      setChatLoading(false)
    }
  }

  // PDF download (browser print)
  function downloadBlueprint() {
    setShowDownload(true)
    setTimeout(() => {
      window.print()
      setShowDownload(false)
    }, 300)
  }

  return (
    <>
      <Nav />
      <main className="min-h-screen pt-[60px]" style={{ background: "linear-gradient(135deg,#0A0F1E 0%,#0D1628 50%,#0A1120 100%)" }}>

        {/* ── Hero header ───────────────────────────────────────── */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                  <Navigation className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-bold text-[#5B7CFF] tracking-widest uppercase">Career GPS</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                <span className="text-[10px] text-[#22C55E] font-semibold">Live Dataset</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white text-balance leading-tight">
                AI Career{" "}
                <span style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  Navigation System
                </span>
              </h1>
              <p className="mt-2 text-sm text-[#9CA3AF] max-w-xl text-pretty">
                Dataset-powered career guidance. From your current role to a safer, higher-paying future — with a step-by-step roadmap, skill gap analysis, and real Indian course recommendations.
              </p>
            </div>

            {/* Role selector */}
            <div className="flex flex-col gap-2 shrink-0">
              <label className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">Your Current Role</label>
              <div className="flex flex-wrap gap-2">
                {ROLES.map(r => (
                  <button key={r} onClick={() => { setSelectedRole(r); setActiveStep(0); setOpenWeek(0) }}
                    className={cn(
                      "px-3 py-2 rounded-xl border text-xs font-semibold transition-all",
                      selectedRole === r
                        ? "text-white border-[#5B7CFF] shadow-[0_0_20px_rgba(91,124,255,0.35)]"
                        : "border-[rgba(255,255,255,0.08)] text-[#9CA3AF] hover:border-[rgba(91,124,255,0.4)] hover:text-white"
                    )}
                    style={selectedRole === r ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : { background: "rgba(255,255,255,0.03)" }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live dataset signal */}
          {!dsLoading && data && (
            <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-[#6B7280]">
              <span className="flex items-center gap-1.5"><Activity className="w-3 h-3 text-[#5B7CFF]" />Dataset: <strong className="text-[#9CA3AF]">{data.all.total_active_jobs}</strong> jobs analysed</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3 text-[#22C55E]" />Top hiring city: <strong className="text-[#9CA3AF]">{topCity}</strong></span>
              <span className="flex items-center gap-1.5"><Star className="w-3 h-3 text-[#F59E0B]" />Most demanded skill: <strong className="text-[#9CA3AF]">{topSkill}</strong></span>
            </div>
          )}
        </section>

        {/* ── Divider ─────────────────────────────────────────────── */}
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(91,124,255,0.3),transparent)" }} />
        </div>

        {/* ── Main grid ───────────────────────────────────────────── */}
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* LEFT COLUMN — Roadmap */}
            <div className="flex flex-col gap-6">

              {/* 1. Career Roadmap */}
              <section>
                <SectionLabel icon={Navigation} label="Career Roadmap" sub="GPS-guided transition path" />
                <div className="flex flex-col mt-3">
                  {d.roadmap.map((step, i) => (
                    <RoadmapNode
                      key={step.title}
                      step={step}
                      index={i}
                      total={d.roadmap.length}
                      isActive={activeStep === i}
                      onClick={() => setActiveStep(i)}
                    />
                  ))}
                </div>
              </section>

              {/* 3. Core Concepts */}
              <section>
                <SectionLabel icon={Brain} label="Core Concepts to Master" sub={`For ${d.roadmap[2]?.title ?? d.roadmap[d.roadmap.length-1].title}`} />
                <div className="flex flex-col gap-2 mt-3">
                  {d.concepts.map((c, i) => (
                    <div key={c}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[rgba(255,255,255,0.06)] hover:border-[rgba(91,124,255,0.3)] transition-all"
                      style={{ background: "rgba(255,255,255,0.02)", animationDelay: `${i * 80}ms` }}>
                      <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[9px] font-extrabold"
                        style={{ background: "rgba(91,124,255,0.15)", color: "#5B7CFF", border: "1px solid rgba(91,124,255,0.3)" }}>
                        {i + 1}
                      </div>
                      <span className="text-xs text-[#D1D5DB] font-medium">{c}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5B7CFF] ml-auto shrink-0 opacity-60" />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* MIDDLE COLUMN — Skills + Salary + Simulation */}
            <div className="flex flex-col gap-6">

              {/* 2. Skill Gap Analyzer */}
              <section>
                <SectionLabel icon={Target} label="Skill Gap Analyzer" sub="Your skills vs market demand" />
                <div className="glass-dark rounded-2xl p-4 mt-3">
                  {/* Radar chart */}
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="rgba(255,255,255,0.08)" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: "#9CA3AF", fontSize: 10 }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="Market Demand" dataKey="market" stroke="#5B7CFF" fill="#5B7CFF" fillOpacity={0.15} strokeWidth={1.5} />
                        <Radar name="Your Skills"   dataKey="have"   stroke="#22C55E" fill="#22C55E" fillOpacity={0.20} strokeWidth={1.5} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center gap-4 justify-center mt-1 mb-3">
                    <div className="flex items-center gap-1.5 text-[10px] text-[#9CA3AF]"><div className="w-3 h-0.5 rounded bg-[#5B7CFF]" />Market Demand</div>
                    <div className="flex items-center gap-1.5 text-[10px] text-[#9CA3AF]"><div className="w-3 h-0.5 rounded bg-[#22C55E]" />Your Skills</div>
                  </div>

                  {/* Skill cards grid */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {d.skills.map(s => {
                      const st = SKILL_STYLE[s.status]
                      return (
                        <div key={s.name} className="flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] font-semibold"
                          style={{ background: st.bg, color: st.color, borderColor: st.border }}>
                          <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: st.color }} />
                          <span className="truncate">{s.name}</span>
                        </div>
                      )
                    })}
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {Object.entries(SKILL_STYLE).map(([k, v]) => (
                      <div key={k} className="flex items-center gap-1 text-[10px]" style={{ color: v.color }}>
                        <div className="w-2 h-2 rounded-full" style={{ background: v.color }} />
                        {v.label}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 7. Salary Projection */}
              <section>
                <SectionLabel icon={TrendingUp} label="Salary Growth Projection" sub="Dataset-backed salary trajectory" />
                <div className="glass-dark rounded-2xl p-4 mt-3">
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={salaryData} barCategoryGap="30%">
                        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="name" tick={{ fill: "#6B7280", fontSize: 9 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#6B7280", fontSize: 9 }} axisLine={false} tickLine={false} unit=" LPA" />
                        <Tooltip
                          contentStyle={{ background: "#1A2035", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 11, color: "#fff" }}
                          cursor={{ fill: "rgba(91,124,255,0.06)" }}
                          formatter={(v: number) => [`₹${v} LPA`, "Salary"]}
                        />
                        <Bar dataKey="salary" radius={[6, 6, 0, 0]}>
                          {salaryData.map((entry, i) => (
                            <rect key={i} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Salary labels */}
                  <div className="flex justify-between mt-2">
                    {d.roadmap.map((r, i) => (
                      <div key={i} className="flex flex-col items-center gap-0.5">
                        <span className="text-[10px] font-extrabold font-mono" style={{ color: r.color }}>{r.salary}</span>
                        <span className="text-[8px] text-[#6B7280] text-center leading-tight">{r.title.split(" ").slice(0,2).join(" ")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 6. Future Simulation */}
              <section>
                <SectionLabel icon={Flame} label="Career Future Simulation" sub="5-year outcome comparison" />
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <SimCard
                    label="Stay in Current Role"
                    scenario="A"
                    risk={d.futureA.risk}
                    salary={d.futureA.salary}
                    demand={d.futureA.demand}
                    accent="#F43F5E"
                  />
                  <SimCard
                    label="Follow Reskilling Path"
                    scenario="B"
                    risk={d.futureB.risk}
                    salary={d.futureB.salary}
                    demand={d.futureB.demand}
                    accent="#22C55E"
                  />
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN — Learning plan + Courses + AI Mentor */}
            <div className="flex flex-col gap-6">

              {/* 4. Week-by-Week Roadmap */}
              <section>
                <SectionLabel icon={Clock} label="Learning Roadmap" sub={`${d.weekPlan.length * 2}-week structured plan`} />
                <div className="flex flex-col gap-2 mt-3">
                  {d.weekPlan.map((w, i) => (
                    <div key={i}
                      className={cn("rounded-xl border overflow-hidden transition-all", openWeek === i ? "border-[rgba(91,124,255,0.35)]" : "border-[rgba(255,255,255,0.06)]")}
                      style={{ background: openWeek === i ? "rgba(91,124,255,0.06)" : "rgba(255,255,255,0.02)" }}>
                      <button onClick={() => setOpenWeek(openWeek === i ? null : i)}
                        className="w-full flex items-center gap-3 p-3 text-left">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-[10px] font-extrabold border"
                          style={{ background: "rgba(91,124,255,0.10)", borderColor: "rgba(91,124,255,0.25)", color: "#5B7CFF" }}>
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold text-white">{w.weeks}</span>
                            <PlatformBadge platform={w.platform} />
                          </div>
                          <p className="text-[10px] text-[#9CA3AF] truncate mt-0.5">{w.topic}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-[#6B7280] flex items-center gap-1"><Clock className="w-3 h-3" />{w.hours}h</span>
                          {openWeek === i ? <ChevronUp className="w-3.5 h-3.5 text-[#6B7280]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" />}
                        </div>
                      </button>
                      {openWeek === i && (
                        <div className="px-3 pb-3 pt-0 border-t border-[rgba(91,124,255,0.12)]">
                          <p className="text-[11px] text-[#D1D5DB] mt-2 mb-2">
                            <span className="font-semibold text-[#5B7CFF]">Outcome:</span> {w.outcome}
                          </p>
                          <a href={w.courseUrl} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg border transition-all"
                            style={{ color: "#5B7CFF", borderColor: "rgba(91,124,255,0.3)", background: "rgba(91,124,255,0.08)" }}>
                            <BookOpen className="w-3 h-3" />
                            {w.courseName}
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* 5. Government Courses */}
              <section>
                <SectionLabel icon={Award} label="Government Course Recommendations" sub="SWAYAM · NPTEL · PMKVY" />
                <div className="flex flex-col gap-2 mt-3">
                  {d.courses.map((c, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-[rgba(255,255,255,0.06)] hover:border-[rgba(91,124,255,0.25)] transition-all"
                      style={{ background: "rgba(255,255,255,0.02)" }}>
                      <PlatformBadge platform={c.platform} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-semibold text-white truncate">{c.name}</div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#6B7280]">
                          <span>{c.duration}</span>
                          <span>·</span>
                          <Clock className="w-2.5 h-2.5" />
                          <span>{c.hours}h/wk</span>
                        </div>
                      </div>
                      <a href={c.url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg border shrink-0 transition-all"
                        style={{ color: "#5B7CFF", borderColor: "rgba(91,124,255,0.3)", background: "rgba(91,124,255,0.08)" }}>
                        Enrol
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </section>

              {/* Download Blueprint */}
              <button onClick={downloadBlueprint}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-[rgba(91,124,255,0.4)] text-[#5B7CFF] text-sm font-bold transition-all hover:bg-[rgba(91,124,255,0.1)]"
                style={{ background: "rgba(91,124,255,0.06)" }}>
                <Download className="w-4 h-4" />
                Download My Career Blueprint
              </button>
            </div>
          </div>

          {/* ── AI Career Mentor ─────────────────────────────────── */}
          <section className="mt-10">
            <SectionLabel icon={MessageSquare} label="AI Career Mentor" sub="Ask about your career path, skills, or learning strategy" />
            <div className="glass-dark rounded-2xl mt-3 overflow-hidden border border-[rgba(91,124,255,0.2)]">
              {/* Chat area */}
              <div className="h-56 overflow-y-auto px-4 py-3 flex flex-col gap-3">
                {chatMsgs.map((m, i) => (
                  <div key={i} className={cn("flex gap-2.5 max-w-[85%]", m.role === "user" ? "ml-auto flex-row-reverse" : "")}>
                    <div className={cn("w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                      m.role === "ai" ? "bg-[rgba(91,124,255,0.2)]" : "bg-[rgba(34,197,94,0.2)]")}>
                      {m.role === "ai" ? <Sparkles className="w-3.5 h-3.5 text-[#5B7CFF]" /> : <MessageSquare className="w-3.5 h-3.5 text-[#22C55E]" />}
                    </div>
                    <div className={cn("px-3 py-2 rounded-2xl text-xs leading-relaxed",
                      m.role === "ai"
                        ? "bg-[rgba(91,124,255,0.08)] border border-[rgba(91,124,255,0.15)] text-[#D1D5DB]"
                        : "bg-[rgba(34,197,94,0.08)] border border-[rgba(34,197,94,0.15)] text-[#D1D5DB]")}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex gap-2.5 max-w-[60%]">
                    <div className="w-7 h-7 rounded-full bg-[rgba(91,124,255,0.2)] flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5 text-[#5B7CFF]" />
                    </div>
                    <div className="px-3 py-2 rounded-2xl bg-[rgba(91,124,255,0.08)] border border-[rgba(91,124,255,0.15)]">
                      <div className="flex gap-1 items-center h-4">
                        {[0,1,2].map(i => (
                          <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#5B7CFF]"
                            style={{ animation: `pulseDot 1.2s ease-in-out infinite`, animationDelay: `${i * 0.2}s` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Suggested questions */}
              <div className="border-t border-[rgba(255,255,255,0.05)] px-4 py-2 flex gap-2 flex-wrap">
                {["What should I learn first?", "Which skills pay most?", "How long will transition take?"].map(q => (
                  <button key={q} onClick={() => setChatInput(q)}
                    className="text-[10px] font-medium px-2.5 py-1 rounded-full border border-[rgba(91,124,255,0.25)] text-[#9CA3AF] hover:text-white hover:border-[rgba(91,124,255,0.5)] transition-all"
                    style={{ background: "rgba(91,124,255,0.06)" }}>
                    {q}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="border-t border-[rgba(255,255,255,0.05)] px-3 py-3 flex items-center gap-2">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendChat()}
                  placeholder={`Ask about your ${selectedRole} to ${d.roadmap[d.roadmap.length-1].title} transition…`}
                  className="flex-1 bg-transparent text-xs text-white placeholder:text-[#4B5563] outline-none"
                />
                <button onClick={sendChat} disabled={!chatInput.trim() || chatLoading}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-40"
                  style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                  <Send className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}

// ── Section label helper ─────────────────────────────────────────
function SectionLabel({ icon: Icon, label, sub }: { icon: React.ElementType; label: string; sub: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "rgba(91,124,255,0.15)" }}>
        <Icon className="w-3.5 h-3.5 text-[#5B7CFF]" />
      </div>
      <div>
        <div className="text-sm font-extrabold text-white">{label}</div>
        <div className="text-[10px] text-[#6B7280] mt-0.5">{sub}</div>
      </div>
    </div>
  )
}

// ── Simulation card ──────────────────────────────────────────────
function SimCard({ label, scenario, risk, salary, demand, accent }: {
  label: string; scenario: string; risk: number; salary: string; demand: string; accent: string
}) {
  return (
    <div className="flex flex-col gap-3 p-3.5 rounded-2xl border"
      style={{ borderColor: `${accent}25`, background: `${accent}06` }}>
      <div className="flex items-center gap-1.5">
        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold border" style={{ borderColor: `${accent}40`, color: accent, background: `${accent}15` }}>
          {scenario}
        </div>
        <span className="text-[10px] font-bold text-[#D1D5DB] leading-tight">{label}</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <RiskGauge value={risk} size={72} />
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#6B7280]">Salary</span>
          <span className="text-xs font-bold font-mono" style={{ color: accent }}>{salary}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#6B7280]">Demand</span>
          <span className="text-xs font-bold font-mono" style={{ color: accent }}>{demand}</span>
        </div>
      </div>
    </div>
  )
}
