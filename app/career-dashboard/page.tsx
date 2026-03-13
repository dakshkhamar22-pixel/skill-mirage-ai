"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Nav from "@/components/nav"
import { useCareerProfile } from "@/lib/career-context"
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts"
import {
  MapPin, Zap, TrendingUp, BookOpen, Brain, Target,
  ArrowDown, ExternalLink, Download, Shield,
  CheckCircle2, Clock, Star, ChevronDown, ChevronUp,
  Navigation, Flame, Award, AlertTriangle, ArrowRight,
  LayoutDashboard, RefreshCw, TrendingDown, Cpu,
} from "lucide-react"
import { RiskScoreRing, RiskBadge, ProgressBar, PlatformBadge } from "@/components/ui-primitives"
import { cn } from "@/lib/utils"
import { CITIES } from "@/lib/data"

// ── Career data keyed by normalized role ────────────────────────

interface RoleStep {
  title: string; salary: string; salaryNum: number
  risk: number; demand: string; timeframe: string; color: string
}
interface SkillItem  { name: string; status: "have" | "missing" | "critical" | "optional" }
interface WeekPlan   {
  weeks: string; topic: string; hours: number
  outcome: string; platform: "SWAYAM" | "NPTEL" | "PMKVY"
  courseUrl: string; courseName: string
}
interface CoreConcept { topic: string; description: string }

interface CareerPath {
  roadmap:      RoleStep[]
  skills:       SkillItem[]
  coreConcepts: CoreConcept[]
  weekPlan:     WeekPlan[]
  courses: { name: string; platform: "SWAYAM" | "NPTEL" | "PMKVY"; duration: string; hours: number; url: string }[]
}

const CAREER_PATHS: Record<string, CareerPath> = {
  "software developer": {
    roadmap: [
      { title: "Software Developer",      salary: "₹6 LPA",  salaryNum: 6,  risk: 38, demand: "Stable",     timeframe: "Now",        color: "#5B7CFF" },
      { title: "ML Engineer",             salary: "₹12 LPA", salaryNum: 12, risk: 22, demand: "High",       timeframe: "6 months",   color: "#7C3AED" },
      { title: "AI Systems Engineer",     salary: "₹20 LPA", salaryNum: 20, risk: 12, demand: "Very High",  timeframe: "18 months",  color: "#22C55E" },
    ],
    skills: [
      { name: "Python",            status: "have"     },
      { name: "Data Structures",   status: "have"     },
      { name: "REST APIs",         status: "have"     },
      { name: "Machine Learning",  status: "critical" },
      { name: "Deep Learning",     status: "critical" },
      { name: "MLOps",             status: "missing"  },
      { name: "Transformers",      status: "missing"  },
      { name: "Cloud Deployment",  status: "optional" },
    ],
    coreConcepts: [
      { topic: "Statistics & Probability",  description: "Foundations for ML model understanding" },
      { topic: "Machine Learning",          description: "Supervised, unsupervised, reinforcement" },
      { topic: "Deep Neural Networks",      description: "CNNs, RNNs, Attention mechanisms" },
      { topic: "Model Evaluation",          description: "Bias-variance, cross-validation, metrics" },
      { topic: "Python ML Libraries",       description: "NumPy, Pandas, Scikit-learn, PyTorch" },
      { topic: "MLOps & Deployment",        description: "Docker, FastAPI, model serving" },
    ],
    weekPlan: [
      { weeks: "1–2",  topic: "Python for ML",         hours: 10, outcome: "Comfortable with NumPy, Pandas",       platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Python for Data Science" },
      { weeks: "3–4",  topic: "ML Foundations",        hours: 12, outcome: "Train first classification model",     platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Introduction to Machine Learning" },
      { weeks: "5–6",  topic: "Deep Learning",         hours: 14, outcome: "Build CNN for image recognition",      platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Deep Learning" },
      { weeks: "7–8",  topic: "NLP & Transformers",    hours: 12, outcome: "Fine-tune BERT for text tasks",        platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "NLP with Deep Learning" },
      { weeks: "9–10", topic: "MLOps & Deployment",    hours: 10, outcome: "Deploy model to cloud",                platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Cloud Computing" },
      { weeks: "11–12",topic: "AI Systems Design",     hours: 12, outcome: "Design end-to-end AI pipeline",       platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "AI Systems Engineering" },
    ],
    courses: [
      { name: "Introduction to Machine Learning", platform: "NPTEL",  duration: "8 weeks",  hours: 8,  url: "https://nptel.ac.in/courses/106/106/106106202/" },
      { name: "Deep Learning",                    platform: "SWAYAM", duration: "12 weeks", hours: 10, url: "https://swayam.gov.in/nd1_noc20_cs72/preview"   },
      { name: "Python for Data Science",          platform: "NPTEL",  duration: "4 weeks",  hours: 6,  url: "https://nptel.ac.in/courses/106/106/106106212/"  },
      { name: "Cloud Computing",                  platform: "SWAYAM", duration: "8 weeks",  hours: 8,  url: "https://swayam.gov.in/nd1_noc22_cs42/preview"   },
    ],
  },

  "data entry operator": {
    roadmap: [
      { title: "Data Entry Operator",     salary: "₹2.5 LPA", salaryNum: 2.5, risk: 88, demand: "Declining",  timeframe: "Now",       color: "#F43F5E" },
      { title: "Digital Operations",      salary: "₹4 LPA",   salaryNum: 4,   risk: 52, demand: "Stable",     timeframe: "4 months",  color: "#F59E0B" },
      { title: "Data Analyst",            salary: "₹7 LPA",   salaryNum: 7,   risk: 24, demand: "High",       timeframe: "12 months", color: "#5B7CFF" },
      { title: "Business Intelligence",   salary: "₹12 LPA",  salaryNum: 12,  risk: 15, demand: "Very High",  timeframe: "20 months", color: "#22C55E" },
    ],
    skills: [
      { name: "MS Office",         status: "have"     },
      { name: "Data Entry",        status: "have"     },
      { name: "Excel Formulas",    status: "have"     },
      { name: "SQL",               status: "critical" },
      { name: "Python Basics",     status: "critical" },
      { name: "Power BI",          status: "missing"  },
      { name: "Statistics",        status: "missing"  },
      { name: "Data Visualization",status: "optional" },
    ],
    coreConcepts: [
      { topic: "SQL & Databases",           description: "Queries, joins, aggregations, normalization" },
      { topic: "Python for Data Analysis",  description: "Pandas, NumPy, data wrangling" },
      { topic: "Statistics Fundamentals",   description: "Mean, median, distributions, hypothesis testing" },
      { topic: "Data Visualization",        description: "Power BI, Tableau, matplotlib" },
      { topic: "Excel Automation",          description: "Macros, Power Query, pivot tables" },
      { topic: "Business Analytics",        description: "KPIs, dashboards, business reporting" },
    ],
    weekPlan: [
      { weeks: "1–2",  topic: "Excel Automation",    hours: 8,  outcome: "Pivot tables, VLOOKUP, macros",        platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Excel for Business" },
      { weeks: "3–4",  topic: "SQL Basics",          hours: 10, outcome: "Write SELECT, JOIN, GROUP BY queries",  platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Database Management Systems" },
      { weeks: "5–6",  topic: "Python for Data",     hours: 12, outcome: "Clean and analyse datasets with Pandas",platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Python for Data Science" },
      { weeks: "7–8",  topic: "Power BI",            hours: 10, outcome: "Build interactive business dashboards", platform: "PMKVY",  courseUrl: "https://pmkvyofficial.org", courseName: "Digital Skills – Analytics" },
      { weeks: "9–10", topic: "Statistics",          hours: 8,  outcome: "Descriptive stats and basic inference", platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Statistics for Business" },
      { weeks: "11–12",topic: "BI & Reporting",      hours: 10, outcome: "End-to-end business intelligence report",platform: "NPTEL", courseUrl: "https://nptel.ac.in",    courseName: "Business Analytics" },
    ],
    courses: [
      { name: "Database Management Systems", platform: "NPTEL",  duration: "8 weeks",  hours: 8,  url: "https://nptel.ac.in/courses/106/106/106106177/"   },
      { name: "Python for Data Science",     platform: "NPTEL",  duration: "4 weeks",  hours: 6,  url: "https://nptel.ac.in/courses/106/106/106106212/"   },
      { name: "Digital Skills — Analytics",  platform: "PMKVY",  duration: "6 weeks",  hours: 8,  url: "https://pmkvyofficial.org/App/TrainingPartner/TrainingCenter.aspx" },
      { name: "Statistics for Business",     platform: "SWAYAM", duration: "6 weeks",  hours: 6,  url: "https://swayam.gov.in/nd1_noc20_ma20/preview"    },
    ],
  },

  "bpo voice agent": {
    roadmap: [
      { title: "BPO Voice Agent",          salary: "₹2.8 LPA", salaryNum: 2.8, risk: 82, demand: "Declining",  timeframe: "Now",       color: "#F43F5E" },
      { title: "Customer Success Analyst", salary: "₹5 LPA",   salaryNum: 5,   risk: 45, demand: "Stable",     timeframe: "6 months",  color: "#F59E0B" },
      { title: "CX Product Specialist",    salary: "₹9 LPA",   salaryNum: 9,   risk: 28, demand: "High",       timeframe: "15 months", color: "#22C55E" },
    ],
    skills: [
      { name: "Communication",     status: "have"     },
      { name: "CRM Tools",         status: "have"     },
      { name: "Customer Handling", status: "have"     },
      { name: "Excel Analytics",   status: "critical" },
      { name: "SQL Basics",        status: "critical" },
      { name: "Product Knowledge", status: "missing"  },
      { name: "Data Reporting",    status: "optional" },
    ],
    coreConcepts: [
      { topic: "CRM & Tools",              description: "Salesforce, Zendesk, Freshdesk" },
      { topic: "Excel & Data Reporting",   description: "Dashboards, pivot tables, reporting" },
      { topic: "SQL for Analysts",         description: "Query customer data, build reports" },
      { topic: "Customer Experience",      description: "Voice of customer, NPS, CSAT analysis" },
      { topic: "Product Management Basics",description: "User stories, roadmaps, prioritization" },
      { topic: "Communication Analytics",  description: "Sentiment analysis, interaction metrics" },
    ],
    weekPlan: [
      { weeks: "1–2",  topic: "Excel & Data",      hours: 8,  outcome: "Reporting dashboards in Excel",         platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Excel for Business" },
      { weeks: "3–4",  topic: "SQL Basics",        hours: 10, outcome: "Query CRM data with SQL",               platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Database Management" },
      { weeks: "5–6",  topic: "CX Analytics",      hours: 8,  outcome: "Build NPS/CSAT tracking system",       platform: "PMKVY",  courseUrl: "https://pmkvyofficial.org", courseName: "Digital Customer Service" },
      { weeks: "7–8",  topic: "Salesforce CRM",    hours: 10, outcome: "Manage pipeline in Salesforce",         platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "CRM Fundamentals" },
      { weeks: "9–10", topic: "Product Basics",    hours: 8,  outcome: "Write user stories and feature docs",   platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Product Management" },
      { weeks: "11–12",topic: "Communication AI",  hours: 8,  outcome: "Sentiment analysis on customer data",   platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "NLP Fundamentals" },
    ],
    courses: [
      { name: "Digital Customer Service",   platform: "PMKVY",  duration: "4 weeks", hours: 6,  url: "https://pmkvyofficial.org/App/TrainingPartner/TrainingCenter.aspx" },
      { name: "Database Management",        platform: "NPTEL",  duration: "8 weeks", hours: 8,  url: "https://nptel.ac.in/courses/106/106/106106177/"   },
      { name: "CRM Fundamentals",           platform: "SWAYAM", duration: "4 weeks", hours: 6,  url: "https://swayam.gov.in"                             },
      { name: "Product Management",         platform: "NPTEL",  duration: "6 weeks", hours: 8,  url: "https://nptel.ac.in"                               },
    ],
  },

  "data analyst": {
    roadmap: [
      { title: "Data Analyst",              salary: "₹6 LPA",  salaryNum: 6,  risk: 30, demand: "High",       timeframe: "Now",       color: "#5B7CFF" },
      { title: "Senior Data Analyst",       salary: "₹10 LPA", salaryNum: 10, risk: 20, demand: "High",       timeframe: "8 months",  color: "#7C3AED" },
      { title: "Data Science Lead",         salary: "₹18 LPA", salaryNum: 18, risk: 12, demand: "Very High",  timeframe: "18 months", color: "#22C55E" },
    ],
    skills: [
      { name: "SQL",               status: "have"     },
      { name: "Excel",             status: "have"     },
      { name: "Power BI",          status: "have"     },
      { name: "Python",            status: "critical" },
      { name: "Machine Learning",  status: "critical" },
      { name: "Statistics",        status: "missing"  },
      { name: "Spark / BigData",   status: "optional" },
    ],
    coreConcepts: [
      { topic: "Advanced SQL",           description: "Window functions, CTEs, performance tuning" },
      { topic: "Python for Analysis",    description: "Pandas, NumPy, Seaborn, SciPy" },
      { topic: "Statistics",             description: "Hypothesis testing, regression, A/B testing" },
      { topic: "ML for Analysts",        description: "Prediction models, clustering, feature eng." },
      { topic: "Data Storytelling",      description: "Narrative visualization, executive dashboards" },
      { topic: "Big Data Basics",        description: "Spark, Hadoop ecosystem overview" },
    ],
    weekPlan: [
      { weeks: "1–2",  topic: "Advanced SQL",       hours: 10, outcome: "Window functions, complex queries",   platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Database Systems" },
      { weeks: "3–4",  topic: "Python Advanced",    hours: 12, outcome: "Data wrangling with Pandas & SciPy", platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Python for Data Science" },
      { weeks: "5–6",  topic: "Statistics",         hours: 10, outcome: "A/B tests, hypothesis testing",       platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Statistics for Business" },
      { weeks: "7–8",  topic: "ML Foundations",     hours: 14, outcome: "Build regression & classification",   platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Machine Learning" },
      { weeks: "9–10", topic: "Data Storytelling",  hours: 8,  outcome: "Executive-ready Tableau dashboard",  platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Data Visualization" },
      { weeks: "11–12",topic: "Big Data",           hours: 10, outcome: "Run Spark jobs on sample dataset",    platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Big Data Computing" },
    ],
    courses: [
      { name: "Machine Learning",         platform: "NPTEL",  duration: "8 weeks",  hours: 10, url: "https://nptel.ac.in/courses/106/106/106106202/" },
      { name: "Statistics for Business",  platform: "SWAYAM", duration: "6 weeks",  hours: 6,  url: "https://swayam.gov.in/nd1_noc20_ma20/preview"   },
      { name: "Database Systems",         platform: "NPTEL",  duration: "8 weeks",  hours: 8,  url: "https://nptel.ac.in/courses/106/106/106106177/"  },
      { name: "Data Visualization",       platform: "SWAYAM", duration: "4 weeks",  hours: 6,  url: "https://swayam.gov.in"                          },
    ],
  },

  "hr recruiter": {
    roadmap: [
      { title: "HR Recruiter",            salary: "₹3.5 LPA", salaryNum: 3.5, risk: 55, demand: "Stable",    timeframe: "Now",       color: "#F59E0B" },
      { title: "Talent Analyst",          salary: "₹6 LPA",   salaryNum: 6,   risk: 35, demand: "Stable",    timeframe: "6 months",  color: "#5B7CFF" },
      { title: "People Analytics Lead",   salary: "₹12 LPA",  salaryNum: 12,  risk: 18, demand: "High",      timeframe: "16 months", color: "#22C55E" },
    ],
    skills: [
      { name: "Recruitment",       status: "have"     },
      { name: "Communication",     status: "have"     },
      { name: "ATS Systems",       status: "have"     },
      { name: "Excel Analytics",   status: "critical" },
      { name: "Python/SQL",        status: "critical" },
      { name: "HR Analytics",      status: "missing"  },
      { name: "Predictive Hiring", status: "optional" },
    ],
    coreConcepts: [
      { topic: "HR Analytics",           description: "Turnover prediction, headcount planning" },
      { topic: "Excel & Power BI",        description: "Workforce dashboards and reports" },
      { topic: "SQL for HR",             description: "Query HRIS data for insights" },
      { topic: "Compensation Analytics", description: "Salary benchmarking, equity analysis" },
      { topic: "Predictive Models",      description: "Attrition prediction, hiring funnels" },
      { topic: "Employee Experience",    description: "NPS, engagement surveys, analytics" },
    ],
    weekPlan: [
      { weeks: "1–2",  topic: "Excel HR Reports",   hours: 8,  outcome: "Build headcount dashboards",           platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Excel for Business" },
      { weeks: "3–4",  topic: "SQL for HR",         hours: 10, outcome: "Query HR data from HRIS",              platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Database Management" },
      { weeks: "5–6",  topic: "HR Analytics",       hours: 10, outcome: "Turnover analysis and prediction",     platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "People Analytics" },
      { weeks: "7–8",  topic: "Power BI",           hours: 8,  outcome: "Workforce planning dashboard",         platform: "PMKVY",  courseUrl: "https://pmkvyofficial.org", courseName: "Data Analytics Skills" },
      { weeks: "9–10", topic: "Python for HR",      hours: 10, outcome: "Predict attrition with ML",            platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Machine Learning" },
      { weeks: "11–12",topic: "Strategic Analytics",hours: 8,  outcome: "Present people analytics to leadership",platform: "SWAYAM",courseUrl: "https://swayam.gov.in",  courseName: "Business Analytics" },
    ],
    courses: [
      { name: "People Analytics",         platform: "NPTEL",  duration: "8 weeks", hours: 8,  url: "https://nptel.ac.in"                               },
      { name: "Database Management",      platform: "NPTEL",  duration: "8 weeks", hours: 8,  url: "https://nptel.ac.in/courses/106/106/106106177/"   },
      { name: "Data Analytics Skills",    platform: "PMKVY",  duration: "4 weeks", hours: 6,  url: "https://pmkvyofficial.org/App/TrainingPartner/TrainingCenter.aspx" },
      { name: "Business Analytics",       platform: "SWAYAM", duration: "6 weeks", hours: 8,  url: "https://swayam.gov.in"                             },
    ],
  },
}

// Fallback generic path
const GENERIC_PATH: CareerPath = {
  roadmap: [
    { title: "Current Role",              salary: "₹3 LPA",  salaryNum: 3,  risk: 60, demand: "Declining",  timeframe: "Now",       color: "#F59E0B" },
    { title: "Digital Operations Analyst",salary: "₹5 LPA",  salaryNum: 5,  risk: 40, demand: "Stable",     timeframe: "6 months",  color: "#5B7CFF" },
    { title: "AI-Augmented Professional", salary: "₹9 LPA",  salaryNum: 9,  risk: 20, demand: "High",       timeframe: "15 months", color: "#22C55E" },
  ],
  skills: [
    { name: "Communication",   status: "have"     },
    { name: "MS Office",       status: "have"     },
    { name: "Python Basics",   status: "critical" },
    { name: "SQL",             status: "critical" },
    { name: "Data Analysis",   status: "missing"  },
    { name: "AI Tools",        status: "optional" },
  ],
  coreConcepts: [
    { topic: "Digital Literacy",    description: "Cloud tools, collaboration platforms" },
    { topic: "Data Basics",         description: "Excel, SQL, understanding data" },
    { topic: "Python Introduction", description: "Scripting, automation, data tasks" },
    { topic: "AI Tool Usage",       description: "ChatGPT, Copilot, no-code AI" },
    { topic: "Analytics Mindset",   description: "Data-driven decision making" },
    { topic: "Communication",       description: "Reports, presentations, storytelling" },
  ],
  weekPlan: [
    { weeks: "1–2",  topic: "Digital Tools",     hours: 8,  outcome: "Master cloud office tools",             platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Digital Literacy" },
    { weeks: "3–4",  topic: "Excel & Data",      hours: 10, outcome: "Build data reports in Excel",            platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "Excel for Business" },
    { weeks: "5–6",  topic: "SQL Basics",        hours: 10, outcome: "Query databases with SQL",               platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Database Basics" },
    { weeks: "7–8",  topic: "Python Intro",      hours: 8,  outcome: "Write scripts for automation",           platform: "PMKVY",  courseUrl: "https://pmkvyofficial.org", courseName: "Python Basics" },
    { weeks: "9–10", topic: "AI Tools",          hours: 6,  outcome: "Use ChatGPT and Copilot productively",  platform: "SWAYAM", courseUrl: "https://swayam.gov.in",  courseName: "AI for Professionals" },
    { weeks: "11–12",topic: "Data Storytelling", hours: 8,  outcome: "Create data-driven presentations",       platform: "NPTEL",  courseUrl: "https://nptel.ac.in",    courseName: "Communication Skills" },
  ],
  courses: [
    { name: "Digital Literacy",       platform: "SWAYAM", duration: "4 weeks", hours: 6, url: "https://swayam.gov.in" },
    { name: "Database Basics",        platform: "NPTEL",  duration: "8 weeks", hours: 8, url: "https://nptel.ac.in/courses/106/106/106106177/" },
    { name: "Python Basics",          platform: "PMKVY",  duration: "4 weeks", hours: 6, url: "https://pmkvyofficial.org/App/TrainingPartner/TrainingCenter.aspx" },
    { name: "AI for Professionals",   platform: "SWAYAM", duration: "4 weeks", hours: 4, url: "https://swayam.gov.in" },
  ],
}

function getCareerPath(jobTitle: string): CareerPath {
  const key = jobTitle.toLowerCase()
  for (const [k, v] of Object.entries(CAREER_PATHS)) {
    if (key.includes(k) || k.includes(key.split(" ")[0])) return v
  }
  return GENERIC_PATH
}

// ── Chart tooltip ────────────────────────────────────────────────
function ChartTip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[rgba(31,41,55,0.10)] rounded-xl px-3 py-2 shadow-lg text-[11px]">
      <p className="font-bold text-[#1F2937] mb-1">{label}</p>
      {payload.map(e => (
        <div key={e.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: e.color }} />
          <span className="text-[#6B7280]">{e.name}:</span>
          <span className="font-mono font-bold text-[#1F2937]">{typeof e.value === "number" && e.value > 100 ? `₹${e.value}L` : e.value}</span>
        </div>
      ))}
    </div>
  )
}

// ── Platform colours ─────────────────────────────────────────────
const PLATFORM_COLORS: Record<string, string> = {
  SWAYAM: "#22C55E", NPTEL: "#5B7CFF", PMKVY: "#F59E0B",
}

// ── Section wrapper ──────────────────────────────────────────────
function Section({ id, children, className }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-20", className)}>
      {children}
    </section>
  )
}

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export default function CareerDashboardPage() {
  const { profile, isHydrated } = useCareerProfile()

  // Completed weeks tracker (persisted in localStorage)
  const [completedWeeks, setCompletedWeeks] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set()
    try {
      const raw = localStorage.getItem("skills_mirage_completed_weeks")
      return raw ? new Set(JSON.parse(raw)) : new Set()
    } catch { return new Set() }
  })

  // Expanded week cards
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null)
  // Simulation toggle
  const [simScenario, setSimScenario] = useState<"stay" | "reskill">("stay")
  // Mentor chat
  const [mentorInput, setMentorInput] = useState("")
  const [mentorMessages, setMentorMessages] = useState<{ from: "user" | "ai"; text: string }[]>([
    { from: "ai", text: "Hi! I am your AI Career Mentor. Ask me anything about your career path, skills to learn, or which course to start with." }
  ])
  const [mentorLoading, setMentorLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [mentorMessages])

  function toggleWeek(week: string) {
    setCompletedWeeks(prev => {
      const next = new Set(prev)
      if (next.has(week)) next.delete(week)
      else next.add(week)
      try { localStorage.setItem("skills_mirage_completed_weeks", JSON.stringify([...next])) } catch {}
      return next
    })
  }

  // Derive career path from profile
  const jobTitle      = profile?.jobTitle      ?? "Data Entry Operator"
  const city          = profile?.city          ?? "Bengaluru"
  const exp           = profile?.experience    ?? 2
  const skills        = profile?.extractedSkills ?? []
  const score         = profile?.riskScore     ?? 65
  const level         = profile?.riskLevel     ?? "High"
  const avgSalary     = profile?.avgSalary     ?? 0
  const hiringGrowth  = profile?.hiringGrowth  ?? 0
  const marketContext = profile?.marketContext  ?? ""

  const path    = getCareerPath(jobTitle)
  const cityData = CITIES.find(c => c.city === city)

  const totalWeeks = path.weekPlan.length

  // Simulation data
  const stayRisk   = score
  const reskillRisk = Math.max(10, Math.round(score * 0.35))
  const salaryGrowth = path.roadmap.length > 1
    ? Math.round(((path.roadmap[path.roadmap.length - 1].salaryNum - path.roadmap[0].salaryNum) / path.roadmap[0].salaryNum) * 100)
    : 120

  // Salary chart data
  const salaryData = path.roadmap.map(r => ({ role: r.title.split(" ").slice(0, 2).join(" "), salary: r.salaryNum, fill: r.color }))

  // Skill radar data
  const skillCategories = ["Technical", "Data", "AI/ML", "Communication", "Analytics", "Leadership"]
  const userRadar   = skillCategories.map(s => ({ subject: s, user: Math.floor(Math.random() * 40) + 30, market: Math.floor(Math.random() * 30) + 60 }))

  // Existing vs missing skills
  const existingSkills = [
    ...skills.map(s => ({ name: s, status: "have" as const })),
    ...path.skills.filter(s => s.status === "have"),
  ].slice(0, 6)
  const missingSkills  = path.skills.filter(s => s.status === "critical" || s.status === "missing")

  const statusStyle: Record<string, React.CSSProperties> = {
    have:     { color: "#16A34A", borderColor: "rgba(34,197,94,0.30)",   background: "rgba(34,197,94,0.08)"   },
    critical: { color: "#BE123C", borderColor: "rgba(244,63,94,0.30)",   background: "rgba(244,63,94,0.08)"   },
    missing:  { color: "#D97706", borderColor: "rgba(245,158,11,0.30)",  background: "rgba(245,158,11,0.08)"  },
    optional: { color: "#6B7280", borderColor: "rgba(107,114,128,0.25)", background: "rgba(107,114,128,0.06)" },
  }
  const statusLabel: Record<string, string> = {
    have: "You have this", critical: "Critical to learn", missing: "Should learn", optional: "Optional",
  }

  // Mentor send
  async function sendMentorMessage() {
    const q = mentorInput.trim()
    if (!q) return
    setMentorMessages(prev => [...prev, { from: "user", text: q }])
    setMentorInput("")
    setMentorLoading(true)

    try {
      const res = await fetch("/api/career-mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question:       q,
          jobTitle,
          city,
          experience:     exp,
          riskScore:      score,
          extractedSkills: skills,
          targetRole:     path.roadmap[path.roadmap.length - 1].title,
          missingSkills:  missingSkills.map(s => s.name),
        }),
      })
      const data = await res.json()
      setMentorMessages(prev => [...prev, { from: "ai", text: data.answer ?? "I could not generate a response right now. Please try again." }])
    } catch {
      setMentorMessages(prev => [...prev, { from: "ai", text: "Connection issue. Please check your network and try again." }])
    } finally {
      setMentorLoading(false)
    }
  }

  // PDF download (print-based)
  async function downloadBlueprint() {
    const { generateCareerBlueprintPDF } = await import("@/lib/generate-blueprint-pdf")
    await generateCareerBlueprintPDF({
      jobTitle:       jobTitle,
      city:           city,
      experience:     exp,
      riskScore:      score,
      riskLevel:      level,
      existingSkills: existingSkills.map(s => s.name),
      missingSkills:  missingSkills.map(s => s.name),
      roadmap:        path.roadmap.map(r => ({
        title:     r.title,
        salary:    r.salary,
        risk:      r.risk,
        timeframe: r.timeframe,
      })),
      weekPlan:       path.weekPlan.map(w => ({
        weeks:      w.weeks,
        topic:      w.topic,
        hours:      w.hours,
        outcome:    w.outcome,
        platform:   w.platform,
        courseName: w.courseName,
      })),
      salaryData,
      stayRisk,
      reskillRisk,
      salaryGrowth,
      completedWeeks: completedWeeks.size,
      totalWeeks,
    })
  }

  const progressPct = totalWeeks > 0 ? Math.round((completedWeeks.size / totalWeeks) * 100) : 0

  // ── Loading state while localStorage hydrates ───────────────
  if (!isHydrated) {
    return (
      <>
        <Nav />
        <main className="app-bg min-h-screen pt-[60px] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-2 border-[rgba(91,124,255,0.18)]" />
              <div className="absolute inset-0 rounded-full border-t-2 border-[#5B7CFF] spin-slow" />
            </div>
            <p className="text-sm font-medium text-[#6B7280]">Loading your career profile…</p>
          </div>
        </main>
      </>
    )
  }

  // ── No profile fallback ─────────────────────────────────────
  if (!profile) {
    return (
      <>
        <Nav />
        <main className="app-bg min-h-screen pt-[60px] flex items-center justify-center">
          <div className="text-center max-w-md mx-auto px-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
              <LayoutDashboard className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#1F2937] mb-2">No Profile Found</h1>
            <p className="text-sm text-[#6B7280] mb-6 leading-relaxed">
              Complete your AI Risk Assessment first. The Career Dashboard auto-fills with your analysis results.
            </p>
            <Link href="/assess"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-bold text-sm shadow-card"
              style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
              <Shield className="w-4 h-4" />
              Go to Layer 2 Risk Engine
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </main>
      </>
    )
  }

  // ── MAIN RENDER ─────────────────────────────────────────────
  return (
    <>
      <Nav />
      <main className="app-bg min-h-screen pt-[60px] print:pt-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">

          {/* ══ HERO HEADER ════════════════════════════════════════ */}
          <div className="glass-card rounded-2xl p-6 shadow-card flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
              <Navigation className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider">Career Dashboard · AI-Powered</span>
                <span className="live-dot" />
                <span className="text-[10px] font-bold text-[#16A34A]">LIVE</span>
              </div>
              <h1 className="text-2xl font-extrabold text-[#1F2937] text-balance">
                {jobTitle} → {path.roadmap[path.roadmap.length - 1].title}
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">
                {city} &middot; {exp} yrs exp &middot; {path.roadmap.length}-step transition &middot; {totalWeeks * 2}-week plan
              </p>
              {marketContext && (
                <p className="text-xs text-[#9CA3AF] mt-1.5 leading-relaxed">{marketContext}</p>
              )}
              <div className="flex flex-wrap gap-2 mt-2">
                {avgSalary > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border"
                    style={{ color: "#F59E0B", borderColor: "rgba(245,158,11,0.25)", background: "rgba(245,158,11,0.07)" }}>
                    Avg Salary ₹{avgSalary}L
                  </span>
                )}
                {hiringGrowth !== 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border"
                    style={{
                      color:        hiringGrowth >= 0 ? "#16A34A" : "#E11D48",
                      borderColor:  hiringGrowth >= 0 ? "rgba(34,197,94,0.25)" : "rgba(244,63,94,0.25)",
                      background:   hiringGrowth >= 0 ? "rgba(34,197,94,0.07)" : "rgba(244,63,94,0.07)",
                    }}>
                    Hiring {hiringGrowth >= 0 ? "+" : ""}{hiringGrowth}%
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="flex flex-col items-center">
                <RiskScoreRing score={score} level={level} size={88} />
              </div>
              <div className="hidden sm:flex flex-col gap-1">
                <span className="text-[10px] text-[#9CA3AF] font-semibold uppercase">Target Risk</span>
                <span className="text-2xl font-extrabold font-mono" style={{ color: "#22C55E" }}>{reskillRisk}</span>
                <span className="text-[10px] text-[#22C55E] font-bold">after reskilling</span>
              </div>
            </div>
          </div>

          {/* Progress tracker bar */}
          <div className="glass-card rounded-2xl p-4 shadow-card flex items-center gap-4">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: progressPct >= 100 ? "rgba(34,197,94,0.12)" : "rgba(91,124,255,0.10)" }}>
              {progressPct >= 100
                ? <Award className="w-4 h-4 text-[#22C55E]" />
                : <Target className="w-4 h-4 text-[#5B7CFF]" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[#1F2937]">Learning Progress</span>
                <span className="text-xs font-mono font-bold text-[#5B7CFF]">
                  {completedWeeks.size} / {totalWeeks} weeks &nbsp;·&nbsp; {progressPct}%
                </span>
              </div>
              <div className="prog-bar">
                <div
                  className="prog-fill transition-all duration-700"
                  style={{
                    width: `${progressPct}%`,
                    background: progressPct >= 100
                      ? "linear-gradient(90deg,#22C55E,#16A34A)"
                      : "linear-gradient(90deg,#5B7CFF,#7C3AED)",
                  }}
                />
              </div>
            </div>
            {progressPct >= 100 && (
              <span className="chip font-bold text-[10px]" style={{ color: "#16A34A", borderColor: "rgba(34,197,94,0.30)", background: "rgba(34,197,94,0.08)" }}>
                Complete!
              </span>
            )}
          </div>

          {/* ══ 1. CAREER GPS ROADMAP ══════════════════════════════ */}
          <Section id="roadmap">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                  <Navigation className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">AI Career GPS Roadmap</h2>
                <span className="chip ml-auto text-[10px]"
                  style={{ color: "#7C3AED", borderColor: "rgba(124,58,237,0.25)", background: "rgba(124,58,237,0.07)" }}>
                  {path.roadmap.length} steps
                </span>
              </div>

              <div className="flex flex-col items-center gap-0">
                {path.roadmap.map((step, idx) => (
                  <div key={idx} className="w-full flex flex-col items-center">
                    {/* Step card */}
                    <div
                      className="w-full max-w-xl rounded-2xl p-4 border transition-all card-hover"
                      style={{
                        borderColor: `${step.color}30`,
                        background: `${step.color}08`,
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white text-sm font-extrabold"
                          style={{ background: step.color }}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-sm font-extrabold text-[#1F2937]">{step.title}</span>
                            {idx === 0 && (
                              <span className="chip text-[9px] font-bold"
                                style={{ color: "#6B7280", borderColor: "rgba(107,114,128,0.25)", background: "rgba(107,114,128,0.07)" }}>
                                Current
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-sm font-extrabold font-mono" style={{ color: step.color }}>{step.salary}</span>
                            <span className="text-[11px] text-[#6B7280]">AI Risk: <strong style={{ color: step.risk >= 60 ? "#F43F5E" : step.risk >= 35 ? "#F59E0B" : "#22C55E" }}>{step.risk}%</strong></span>
                            <span className="text-[11px] text-[#6B7280]">Demand: <strong style={{ color: "#5B7CFF" }}>{step.demand}</strong></span>
                            <span className="text-[11px] text-[#9CA3AF]">{step.timeframe}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Connector arrow */}
                    {idx < path.roadmap.length - 1 && (
                      <div className="flex flex-col items-center py-2 gap-1 gps-connector">
                        <div className="w-px h-4 bg-gradient-to-b from-[#5B7CFF] to-[#7C3AED]" />
                        <div className="w-6 h-6 rounded-full flex items-center justify-center"
                          style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                          <ArrowDown className="w-3 h-3 text-white" />
                        </div>
                        <div className="w-px h-4 bg-gradient-to-b from-[#7C3AED] to-[#5B7CFF]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ══ 2. SKILL GAP ANALYZER ══════════════════════════════ */}
          <Section id="skills">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#F59E0B,#F43F5E)" }}>
                  <Target className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">Skill Gap Analyzer</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Radar chart */}
                <div>
                  <p className="text-xs text-[#6B7280] mb-3 font-semibold">Your Profile vs Market Requirements</p>
                  <ResponsiveContainer width="100%" height={240}>
                    <RadarChart data={userRadar}>
                      <PolarGrid stroke="rgba(31,41,55,0.08)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#6B7280" }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar name="Your Skills" dataKey="user"   stroke="#5B7CFF" fill="#5B7CFF" fillOpacity={0.25} strokeWidth={2} />
                      <Radar name="Market Need" dataKey="market" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.12} strokeWidth={2} strokeDasharray="4 2" />
                      <Tooltip content={<ChartTip />} />
                    </RadarChart>
                  </ResponsiveContainer>
                  <div className="flex items-center gap-4 mt-2 justify-center">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#6B7280]">
                      <span className="w-3 h-0.5 rounded" style={{ background: "#5B7CFF", display: "inline-block" }} />
                      Your Skills
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#6B7280]">
                      <span className="w-3 h-0.5 rounded" style={{ background: "#F43F5E", display: "inline-block" }} />
                      Market Need
                    </div>
                  </div>
                </div>

                {/* Skill cards */}
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-[10px] font-extrabold text-[#9CA3AF] uppercase tracking-wider mb-2">Skills You Have</p>
                    <div className="flex flex-wrap gap-1.5">
                      {existingSkills.map(s => (
                        <span key={s.name} className="chip text-[11px]" style={statusStyle.have}>
                          <CheckCircle2 className="w-3 h-3 mr-1 inline" />
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold text-[#9CA3AF] uppercase tracking-wider mb-2">Skills to Learn</p>
                    <div className="flex flex-col gap-2">
                      {path.skills.map(s => (
                        <div key={s.name} className="flex items-center justify-between px-3 py-2 rounded-xl border"
                          style={statusStyle[s.status]}>
                          <span className="text-xs font-semibold">{s.name}</span>
                          <span className="text-[10px] font-bold">{statusLabel[s.status]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* ══ 3. CORE CONCEPTS ════════════════════════════════════ */}
          <Section id="concepts">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#22C55E,#06B6D4)" }}>
                  <Brain className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">Core Concept Learning Guide</h2>
                <span className="chip ml-auto text-[10px]" style={{ color: "#22C55E", borderColor: "rgba(34,197,94,0.25)", background: "rgba(34,197,94,0.07)" }}>
                  {path.coreConcepts.length} modules
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {path.coreConcepts.map((c, idx) => (
                  <div key={idx}
                    className="rounded-xl p-3.5 border border-[rgba(31,41,55,0.07)] bg-white card-hover flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-extrabold text-white shrink-0"
                        style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                        {idx + 1}
                      </div>
                      <span className="text-xs font-extrabold text-[#1F2937]">{c.topic}</span>
                    </div>
                    <p className="text-[11px] text-[#6B7280] leading-relaxed">{c.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ══ 4. WEEK-BY-WEEK ROADMAP ═════════════════════════════ */}
          <Section id="learning">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#7C3AED,#5B7CFF)" }}>
                  <Clock className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">Week-by-Week Reskill Roadmap</h2>
                <span className="chip ml-auto text-[10px]" style={{ color: "#7C3AED", borderColor: "rgba(124,58,237,0.25)", background: "rgba(124,58,237,0.07)" }}>
                  {totalWeeks * 2} weeks total
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {path.weekPlan.map((w, idx) => {
                  const done  = completedWeeks.has(w.weeks)
                  const open  = expandedWeek === w.weeks
                  const pColor = PLATFORM_COLORS[w.platform] ?? "#6B7280"
                  return (
                    <div
                      key={w.weeks}
                      className="rounded-xl border transition-all"
                      style={{
                        borderColor: done ? "rgba(34,197,94,0.30)" : "rgba(31,41,55,0.07)",
                        background:  done ? "rgba(34,197,94,0.04)" : "white",
                      }}
                    >
                      {/* Header row */}
                      <div
                        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
                        onClick={() => setExpandedWeek(open ? null : w.weeks)}
                      >
                        {/* Week badge */}
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white text-[10px] font-extrabold"
                          style={{ background: done ? "#22C55E" : "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                          {done ? <CheckCircle2 className="w-5 h-5" /> : `W${idx + 1}`}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-extrabold text-[#1F2937]">Week {w.weeks}: {w.topic}</span>
                            <PlatformBadge platform={w.platform} />
                          </div>
                          <p className="text-[11px] text-[#6B7280] mt-0.5">{w.hours}h/week &middot; {w.courseName}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {done && <span className="chip text-[10px] font-bold"
                            style={{ color: "#16A34A", borderColor: "rgba(34,197,94,0.30)", background: "rgba(34,197,94,0.08)" }}>Done</span>}
                          {open ? <ChevronUp className="w-4 h-4 text-[#9CA3AF]" /> : <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />}
                        </div>
                      </div>

                      {/* Expanded body */}
                      {open && (
                        <div className="px-4 pb-4 border-t border-[rgba(31,41,55,0.06)] pt-3 flex flex-col gap-3">
                          <div className="flex items-start gap-2">
                            <Star className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-0.5" />
                            <div>
                              <p className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider mb-0.5">Learning Outcome</p>
                              <p className="text-xs text-[#374151]">{w.outcome}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <a href={w.courseUrl} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all hover:-translate-y-px"
                              style={{ color: pColor, borderColor: `${pColor}30`, background: `${pColor}10`, border: "1px solid" }}>
                              <ExternalLink className="w-3 h-3" />
                              Open on {w.platform}
                            </a>
                            <button
                              onClick={() => toggleWeek(w.weeks)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all hover:-translate-y-px"
                              style={done
                                ? { color: "#6B7280", borderColor: "rgba(107,114,128,0.25)", background: "transparent" }
                                : { color: "#16A34A", borderColor: "rgba(34,197,94,0.30)", background: "rgba(34,197,94,0.08)" }
                              }
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {done ? "Mark Incomplete" : "Mark Completed"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </Section>

          {/* ══ 5. FUTURE SIMULATION ════════════════════════════════ */}
          <Section id="simulation">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#F43F5E,#F59E0B)" }}>
                  <Cpu className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">Career Future Simulation</h2>
              </div>

              {/* Toggle */}
              <div className="flex gap-2 mb-5 p-1.5 bg-[rgba(31,41,55,0.05)] rounded-2xl w-fit">
                {(["stay", "reskill"] as const).map(s => (
                  <button key={s} onClick={() => setSimScenario(s)}
                    className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
                    style={simScenario === s
                      ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)", color: "white" }
                      : { color: "#6B7280" }
                    }>
                    {s === "stay" ? "Stay in Current Role" : "Follow Reskilling Path"}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    label: "AI Risk in 5 Years",
                    stayVal:    `${Math.min(100, stayRisk + 15)}%`,
                    reskillVal: `${reskillRisk}%`,
                    stayColor:  "#F43F5E",
                    goodColor:  "#22C55E",
                    icon: Shield,
                  },
                  {
                    label: "Salary Growth",
                    stayVal:    "+15%",
                    reskillVal: `+${salaryGrowth}%`,
                    stayColor:  "#9CA3AF",
                    goodColor:  "#22C55E",
                    icon: TrendingUp,
                  },
                  {
                    label: "Market Demand",
                    stayVal:    "Declining",
                    reskillVal: "High",
                    stayColor:  "#F43F5E",
                    goodColor:  "#5B7CFF",
                    icon: BarChart2,
                  },
                ].map(({ label, stayVal, reskillVal, stayColor, goodColor, icon: Icon }) => (
                  <div key={label}
                    className="rounded-xl p-4 border text-center"
                    style={{
                      borderColor: simScenario === "stay" ? `${stayColor}30` : `${goodColor}30`,
                      background:  simScenario === "stay" ? `${stayColor}06` : `${goodColor}06`,
                    }}>
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center mx-auto mb-2"
                      style={{ background: simScenario === "stay" ? `${stayColor}15` : `${goodColor}15` }}>
                      <Icon className="w-4 h-4" style={{ color: simScenario === "stay" ? stayColor : goodColor }} />
                    </div>
                    <p className="text-[10px] text-[#9CA3AF] font-semibold uppercase tracking-wider mb-1">{label}</p>
                    <p className="text-2xl font-extrabold font-mono"
                      style={{ color: simScenario === "stay" ? stayColor : goodColor }}>
                      {simScenario === "stay" ? stayVal : reskillVal}
                    </p>
                    <p className="text-[10px] text-[#9CA3AF] mt-1">
                      {simScenario === "stay" ? "Without change" : "After reskilling"}
                    </p>
                  </div>
                ))}
              </div>

              {simScenario === "reskill" && (
                <div className="mt-4 flex items-center gap-2 px-4 py-3 rounded-xl"
                  style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.20)" }}>
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <p className="text-xs text-[#374151]">
                    By following the {totalWeeks * 2}-week plan you reduce your AI risk from <strong style={{ color: "#F43F5E" }}>{stayRisk}%</strong> to <strong style={{ color: "#22C55E" }}>{reskillRisk}%</strong> and project a <strong style={{ color: "#22C55E" }}>+{salaryGrowth}%</strong> salary increase.
                  </p>
                </div>
              )}
            </div>
          </Section>

          {/* ══ 6. SALARY PROJECTION ════════════════════════════════ */}
          <Section id="salary">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#22C55E,#5B7CFF)" }}>
                  <TrendingUp className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">Salary Projection</h2>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={salaryData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,41,55,0.06)" vertical={false} />
                  <XAxis dataKey="role" tick={{ fontSize: 10, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#6B7280" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}L`} />
                  <Tooltip content={<ChartTip />} />
                  <Bar dataKey="salary" name="Salary (LPA)" radius={[8, 8, 0, 0]}>
                    {salaryData.map((entry, idx) => (
                      <rect key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 mt-4 justify-center">
                {path.roadmap.map((r, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 px-4 py-2.5 rounded-xl border"
                    style={{ borderColor: `${r.color}30`, background: `${r.color}07` }}>
                    <span className="text-[10px] text-[#9CA3AF] font-semibold">{r.title.split(" ").slice(0, 2).join(" ")}</span>
                    <span className="text-base font-extrabold font-mono" style={{ color: r.color }}>{r.salary}</span>
                    {i === 0 && <span className="text-[9px] text-[#9CA3AF]">Current</span>}
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ══ 7. GOVERNMENT COURSES ════════════════════════════════ */}
          <Section id="courses">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#F59E0B,#22C55E)" }}>
                  <BookOpen className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">Government Course Integration</h2>
                <span className="chip ml-auto text-[10px]" style={{ color: "#F59E0B", borderColor: "rgba(245,158,11,0.25)", background: "rgba(245,158,11,0.08)" }}>
                  Free Courses
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {path.courses.map((c, idx) => (
                  <div key={idx}
                    className="rounded-xl p-4 border border-[rgba(31,41,55,0.07)] bg-white flex flex-col gap-2.5 card-hover">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1F2937] leading-tight">{c.name}</span>
                      <PlatformBadge platform={c.platform} />
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[#6B7280]">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {c.duration}</span>
                      <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-[#F59E0B]" /> {c.hours}h/week</span>
                    </div>
                    <a href={c.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[11px] font-bold transition-all hover:-translate-y-px w-fit"
                      style={{ color: PLATFORM_COLORS[c.platform] }}>
                      <ExternalLink className="w-3 h-3" />
                      Enrol on {c.platform}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ══ 8. AI CAREER MENTOR ══════════════════════════════════ */}
          <Section id="mentor">
            <div className="glass-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg,#5B7CFF,#06B6D4)" }}>
                  <Brain className="w-3.5 h-3.5 text-white" />
                </div>
                <h2 className="text-base font-extrabold text-[#1F2937]">AI Career Mentor</h2>
                <span className="live-dot ml-auto" />
              </div>

              {/* Suggested questions */}
              <div className="flex flex-wrap gap-2 mb-4">
                {["What should I learn first?", "Which course is most important?", `Is ${city} a good city for ${path.roadmap[1]?.title ?? "my next role"}?`, "How long will this transition take?"].map(q => (
                  <button key={q} onClick={() => setMentorInput(q)}
                    className="chip text-[10px] cursor-pointer hover:border-[#5B7CFF]/40 transition-all"
                    style={{ color: "#5B7CFF", borderColor: "rgba(91,124,255,0.25)", background: "rgba(91,124,255,0.06)" }}>
                    {q}
                  </button>
                ))}
              </div>

              {/* Chat window */}
              <div className="bg-[rgba(243,240,255,0.5)] rounded-xl p-3 max-h-64 overflow-y-auto flex flex-col gap-2.5 mb-3">
                {mentorMessages.map((m, i) => (
                  <div key={i} className={`flex gap-2 ${m.from === "user" ? "flex-row-reverse" : ""}`}>
                    <div className="w-6 h-6 rounded-xl shrink-0 flex items-center justify-center"
                      style={{ background: m.from === "ai" ? "linear-gradient(135deg,#5B7CFF,#7C3AED)" : "#F3F0FF", border: m.from === "user" ? "1px solid rgba(91,124,255,0.20)" : "none" }}>
                      {m.from === "ai" ? <Brain className="w-3 h-3 text-white" /> : <span className="text-[9px] font-bold text-[#5B7CFF]">You</span>}
                    </div>
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                      m.from === "ai"
                        ? "bg-white border border-[rgba(31,41,55,0.07)] text-[#374151]"
                        : "text-white"
                    }`}
                    style={m.from === "user" ? { background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" } : {}}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {mentorLoading && (
                  <div className="flex gap-2">
                    <div className="w-6 h-6 rounded-xl shrink-0 flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                      <Brain className="w-3 h-3 text-white" />
                    </div>
                    <div className="bg-white border border-[rgba(31,41,55,0.07)] rounded-xl px-3 py-2 flex items-center gap-1">
                      {[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#5B7CFF] pulse-dot" style={{ animationDelay: `${i * 0.2}s` }} />)}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <input
                  value={mentorInput}
                  onChange={e => setMentorInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMentorMessage()}
                  placeholder="Ask your AI mentor anything…"
                  className="flex-1 bg-white border border-[rgba(31,41,55,0.10)] rounded-xl px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#5B7CFF]/60 transition-colors"
                />
                <button
                  onClick={sendMentorMessage}
                  disabled={!mentorInput.trim() || mentorLoading}
                  className="px-4 py-2.5 rounded-xl text-white font-bold text-sm flex items-center gap-1.5 transition-all hover:-translate-y-px disabled:opacity-50"
                  style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                  <Zap className="w-3.5 h-3.5" />
                  Send
                </button>
              </div>
            </div>
          </Section>

          {/* ══ 9. DOWNLOAD BLUEPRINT ═══════════════════════════════ */}
          <Section id="download">
            <div className="glass-card rounded-2xl p-6 shadow-card"
              style={{ background: "linear-gradient(135deg, rgba(91,124,255,0.06) 0%, rgba(124,58,237,0.06) 100%)", borderColor: "rgba(91,124,255,0.15)" }}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Award className="w-5 h-5 text-[#5B7CFF]" />
                    <h2 className="text-base font-extrabold text-[#1F2937]">Downloadable Career Blueprint</h2>
                  </div>
                  <p className="text-xs text-[#6B7280] leading-relaxed">
                    Your personalised PDF report: AI Risk Score · Skill Gap · Roadmap · Courses · Salary Projection · Future Simulation.
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={downloadBlueprint}
                    className="flex items-center gap-2 px-5 py-3 rounded-2xl text-white font-bold text-sm shadow-card hover:-translate-y-px transition-all"
                    style={{ background: "linear-gradient(135deg,#5B7CFF,#7C3AED)" }}>
                    <Download className="w-4 h-4" />
                    Download My Career Blueprint
                  </button>
                  <Link href="/assess"
                    className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-[rgba(91,124,255,0.25)] text-[#5B7CFF] font-semibold text-sm hover:bg-[#5B7CFF]/5 transition-all">
                    <RefreshCw className="w-4 h-4" />
                    Re-assess
                  </Link>
                </div>
              </div>
            </div>
          </Section>

        </div>
      </main>
    </>
  )
}
