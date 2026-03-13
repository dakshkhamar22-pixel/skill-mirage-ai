import { NextResponse } from "next/server"
import { loadJobsData, computeMetrics, computeEarlyWarnings } from "@/lib/csv-loader"

export async function GET() {
  try {
    const jobs   = loadJobsData()
    const seJobs = jobs.filter(j => j.category === "Software Engineer")
    const dsJobs = jobs.filter(j => j.category === "Data Scientist")

    const allMetrics    = computeMetrics(jobs)
    const seMetrics     = computeMetrics(seJobs)
    const dsMetrics     = computeMetrics(dsJobs)
    const earlyWarnings = computeEarlyWarnings(jobs)

    return NextResponse.json({
      all:               allMetrics,
      software_engineer: seMetrics,
      data_scientist:    dsMetrics,
      early_warnings:    earlyWarnings,
    })
  } catch (err) {
    console.error("[v0] GET /api/dataset ERROR:", err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
