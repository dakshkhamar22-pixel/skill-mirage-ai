// ============================================================
// CSV Loader  — SERVER ONLY
// This file uses Node.js fs and papaparse.
// It must NEVER be imported by client components.
// Only import it from app/api/* or Server Components.
// ============================================================

import fs   from "fs"
import path from "path"
import Papa from "papaparse"

// ── Canonical job record shape ────────────────────────────────
export interface JobRecord {
  id:               string
  job_title:        string
  skills:           string[]
  city:             string
  company:          string
  sector:           string
  salary:           number
  salary_min:       number
  salary_max:       number
  experience:       number
  experience_min:   number
  experience_max:   number
  posted_date:      string
  posted_month:     string
  source:           string
  ai_tool_mentions: number
  is_ai_tagged:     boolean
  category:         "Software Engineer" | "Data Scientist"
}

// ── Raw papaparse row ─────────────────────────────────────────
interface RawRow {
  [key: string]: string
}

// ── Safe numeric converters — never return NaN ────────────────
function safeInt(v: string | undefined | null): number {
  if (v == null) return 0
  const s = v.trim()
  if (s === "") return 0
  const n = parseInt(s, 10)
  return isNaN(n) ? 0 : n
}

function safeFloat(v: string | undefined | null): number {
  if (v == null) return 0
  const s = v.trim()
  if (s === "") return 0
  const n = parseFloat(s)
  return isNaN(n) ? 0 : n
}

function safeStr(v: string | undefined | null): string {
  return v?.trim() ?? ""
}

function parseSkills(raw: string | undefined | null): string[] {
  if (!raw) return []
  return raw
    .split(",")
    .map(s => s.trim())
    .filter(Boolean)
    .filter((s, i, a) => a.indexOf(s) === i) // dedupe
}

// ── Parse one CSV string into JobRecords ──────────────────────
export function parseCSV(
  raw: string,
  category: JobRecord["category"],
  fileName: string
): JobRecord[] {
  const result = Papa.parse<RawRow>(raw, {
    header:          true,
    skipEmptyLines:  true,
    transformHeader: (h: string) => h.trim().toLowerCase(),
  })

  if (result.errors.length > 0) {
    console.log(`[v0] parseCSV(${fileName}) papaparse errors:`, result.errors.slice(0, 5))
  }

  console.log(`[v0] parseCSV(${fileName}) header keys:`, result.meta.fields)
  console.log(`[v0] parseCSV(${fileName}) total rows parsed: ${result.data.length}`)

  if (result.data.length > 0) {
    const sample = result.data[0]
    console.log(`[v0] parseCSV(${fileName}) first row raw:`, {
      id:               sample["id"],
      job_title:        sample["job_title"],
      city:             sample["city"],
      salary_min:       sample["salary_min"],
      salary_max:       sample["salary_max"],
      experience_min:   sample["experience_min"],
      experience_max:   sample["experience_max"],
      ai_tool_mentions: sample["ai_tool_mentions"],
      skills:           sample["skills"]?.slice(0, 40),
    })
  }

  const records = result.data.map((row, i): JobRecord => {
    const salMin  = safeInt(row["salary_min"])
    const salMax  = safeInt(row["salary_max"])
    const expMin  = safeFloat(row["experience_min"])
    const expMax  = safeFloat(row["experience_max"])
    const aiMent  = safeInt(row["ai_tool_mentions"])
    const date    = safeStr(row["posted_date"])

    // Safe mid-points
    const salaryMid = salMin > 0 || salMax > 0
      ? Math.round((salMin + salMax) / 2)
      : 0
    const expMid = expMin > 0 || expMax > 0
      ? +((expMin + expMax) / 2).toFixed(1)
      : 0

    return {
      id:               safeStr(row["id"])       || `${category.replace(" ", "")}_${i + 1}`,
      job_title:        safeStr(row["job_title"]),
      skills:           parseSkills(row["skills"]),
      city:             safeStr(row["city"]),
      company:          safeStr(row["company"]),
      sector:           safeStr(row["sector"]),
      salary_min:       salMin,
      salary_max:       salMax,
      salary:           salaryMid,
      experience_min:   expMin,
      experience_max:   expMax,
      experience:       expMid,
      posted_date:      date,
      posted_month:     date.length >= 7 ? date.slice(0, 7) : "",
      source:           safeStr(row["source"]),
      ai_tool_mentions: aiMent,
      is_ai_tagged:     aiMent > 0,
      category,
    }
  })

  return records
}

// ── Load and merge both CSV files ─────────────────────────────
export function loadJobsData(): JobRecord[] {
  const dataDir = path.join(process.cwd(), "data")

  const readCSV = (name: string): string => {
    const filePath = path.join(dataDir, name)
    if (!fs.existsSync(filePath)) {
      console.log(`[v0] dataset "${name}" not found at ${filePath}`)
      return ""
    }
    return fs.readFileSync(filePath, "utf-8")
  }

  const seRaw = readCSV("naukri_software_engineer.csv")
  const dsRaw = readCSV("naukri_data_scientist.csv")

  const softwareJobs      = seRaw ? parseCSV(seRaw, "Software Engineer", "naukri_software_engineer.csv") : []
  const dataScientistJobs = dsRaw ? parseCSV(dsRaw, "Data Scientist",    "naukri_data_scientist.csv")    : []

  console.log("Software engineer rows:", softwareJobs.length)
  console.log("Data scientist rows:", dataScientistJobs.length)

  const allJobs = [...softwareJobs, ...dataScientistJobs]

  console.log("Total jobs loaded:", allJobs.length)

  return allJobs.sort((a, b) => a.posted_date.localeCompare(b.posted_date))
}

// ── Early Warning Algorithm ───────────────────────────────────
// Groups jobs by (job_title × city), sorts each group by posted_date,
// splits into a "previous" window (first 10) and a "recent" window
// (last 10), computes trend_change, and flags groups where the drop
// is ≤ -25% as warnings.

export interface EarlyWarning {
  role:        string   // job_title
  city:        string
  trend_change: number  // percentage, negative = decline
  recent_jobs:  number
  previous_jobs: number
  severity:    "critical" | "high"
}

export function computeEarlyWarnings(jobs: JobRecord[]): EarlyWarning[] {
  // 1. Group by "role|city"
  const groups: Record<string, JobRecord[]> = {}
  for (const j of jobs) {
    const key = `${j.job_title}|||${j.city}`
    if (!groups[key]) groups[key] = []
    groups[key].push(j)
  }

  const warnings: EarlyWarning[] = []

  for (const [key, records] of Object.entries(groups)) {
    // Need at least 2 records to compare
    if (records.length < 2) continue

    // 2. Sort ascending by posted_date
    const sorted = [...records].sort((a, b) =>
      a.posted_date.localeCompare(b.posted_date)
    )

    // 3. Split into previous (first half up to 10) and recent (last 10)
    const WINDOW = 10
    const recentSlice   = sorted.slice(-WINDOW)
    const previousSlice = sorted.slice(0, Math.min(WINDOW, Math.max(1, sorted.length - recentSlice.length)))

    const recent_jobs   = recentSlice.length
    const previous_jobs = previousSlice.length

    if (previous_jobs === 0) continue

    // 4. Compute trend_change
    const trend_change = ((recent_jobs - previous_jobs) / previous_jobs) * 100

    // 5. Only warn on ≤ -25% decline
    if (trend_change > -25) continue

    const [role, city] = key.split("|||")
    warnings.push({
      role,
      city,
      trend_change: +trend_change.toFixed(1),
      recent_jobs,
      previous_jobs,
      severity: trend_change <= -40 ? "critical" : "high",
    })
  }

  // 6. Sort by steepest decline first
  warnings.sort((a, b) => a.trend_change - b.trend_change)

  return warnings
}

// ── Compute all 5 dashboard metrics from a jobs array ─────────
export function computeMetrics(jobs: JobRecord[]) {
  const total_active_jobs = jobs.length

  // 1. By city
  const cityMap: Record<string, number> = {}
  for (const j of jobs) cityMap[j.city] = (cityMap[j.city] ?? 0) + 1
  const jobs_by_city = Object.entries(cityMap)
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count)

  // 2. By title
  const titleMap: Record<string, number> = {}
  for (const j of jobs) titleMap[j.job_title] = (titleMap[j.job_title] ?? 0) + 1
  const jobs_by_title = Object.entries(titleMap)
    .map(([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20)

  // 3. Top skills
  const skillMap: Record<string, number> = {}
  for (const j of jobs) for (const s of j.skills) skillMap[s] = (skillMap[s] ?? 0) + 1
  const top_skills = Object.entries(skillMap)
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 30)

  // 4. Hiring trends (monthly)
  const trendMap: Record<string, number> = {}
  for (const j of jobs) {
    if (j.posted_month) trendMap[j.posted_month] = (trendMap[j.posted_month] ?? 0) + 1
  }
  const hiring_trends = Object.entries(trendMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }))

  // 5. By sector
  const sectorMap: Record<string, number> = {}
  for (const j of jobs) sectorMap[j.sector] = (sectorMap[j.sector] ?? 0) + 1
  const jobs_by_sector = Object.entries(sectorMap)
    .map(([sector, count]) => ({ sector, count }))
    .sort((a, b) => b.count - a.count)

  // AI-tagged
  const ai_tagged_jobs  = jobs
    .filter(j => j.is_ai_tagged)
    .sort((a, b) => b.ai_tool_mentions - a.ai_tool_mentions)
    .slice(0, 50)
  const ai_tagged_count = jobs.filter(j => j.is_ai_tagged).length

  const avg_ai_mentions = +(
    jobs.reduce((s, j) => s + (isNaN(j.ai_tool_mentions) ? 0 : j.ai_tool_mentions), 0) /
    (jobs.length || 1)
  ).toFixed(2)

  const avg_salary = jobs.length
    ? Math.round(jobs.reduce((s, j) => s + (isNaN(j.salary) ? 0 : j.salary), 0) / jobs.length)
    : 0

  const coMap: Record<string, number> = {}
  for (const j of jobs) coMap[j.company] = (coMap[j.company] ?? 0) + 1
  const top_companies = Object.entries(coMap)
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  return {
    total_active_jobs,
    jobs_by_city,
    jobs_by_title,
    top_skills,
    hiring_trends,
    jobs_by_sector,
    ai_tagged_jobs,
    ai_tagged_count,
    avg_ai_mentions,
    avg_salary,
    top_companies,
  }
}
