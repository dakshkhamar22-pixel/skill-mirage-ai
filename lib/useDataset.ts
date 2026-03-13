"use client"

// ── Client-side hook that fetches parsed CSV metrics ───────────
// Fetches /api/dataset (which reads both CSVs via papaparse) and
// exposes the result with loading / error / refetch state.

import { useState, useEffect } from "react"

// ── Canonical types matching /api/dataset response ─────────────

export interface SkillCount  { skill: string;  count: number }
export interface CityCount   { city: string;   count: number }
export interface TitleCount  { title: string;  count: number }
export interface SectorCount { sector: string; count: number }
export interface CompanyCount{ company: string;count: number }

/** Monthly hiring trend point (YYYY-MM). */
export interface TrendPoint { month: string; count: number }

/** Minimal shape of an AI-tagged job record returned by the API. */
export interface AITaggedJob {
  id: string
  job_title: string
  company: string
  city: string
  sector: string
  skills: string[]
  ai_tool_mentions: number
  salary: number
  experience: number
  posted_date: string
  posted_month: string
  category: "Software Engineer" | "Data Scientist"
}

/** All metrics available for the combined dataset or a per-category subset. */
export interface DatasetMetrics {
  /** 1. Total active job count */
  total_active_jobs: number
  /** 2. Job counts by city, descending */
  jobs_by_city:      CityCount[]
  /** 3. Job counts by job title (top 20), descending */
  jobs_by_title:     TitleCount[]
  /** 4. Most demanded skills (top 30), descending */
  top_skills:        SkillCount[]
  /** 5. Monthly hiring trends, ascending */
  hiring_trends:     TrendPoint[]
  /** Sector distribution */
  jobs_by_sector:    SectorCount[]
  /** AI-tagged job records (ai_tool_mentions >= 5), top 50 */
  ai_tagged_jobs:    AITaggedJob[]
  /** Count of AI-tagged jobs */
  ai_tagged_count:   number
  /** Average AI tool mentions across all jobs in this subset */
  avg_ai_mentions:   number
  /** Mean mid-point salary in INR */
  avg_salary:        number
  /** Top 10 companies by posting count */
  top_companies:     CompanyCount[]
}

/** A single early-warning entry computed from the hiring trend algorithm. */
export interface EarlyWarning {
  role:          string
  city:          string
  trend_change:  number   // negative = decline, e.g. -31.2
  recent_jobs:   number
  previous_jobs: number
  severity:      "critical" | "high"
}

export interface DatasetPayload {
  all:               DatasetMetrics
  software_engineer: DatasetMetrics
  data_scientist:    DatasetMetrics
  early_warnings:    EarlyWarning[]
}

export interface UseDatasetResult {
  data:    DatasetPayload | null
  loading: boolean
  error:   string | null
  refetch: () => void
}

// ── Empty defaults (prevent null-guard boilerplate in components) ─
const EMPTY_METRICS: DatasetMetrics = {
  total_active_jobs: 0,
  jobs_by_city:      [],
  jobs_by_title:     [],
  top_skills:        [],
  hiring_trends:     [],
  jobs_by_sector:    [],
  ai_tagged_jobs:    [],
  ai_tagged_count:   0,
  avg_ai_mentions:   0,
  avg_salary:        0,
  top_companies:     [],
}

export const EMPTY_PAYLOAD: DatasetPayload = {
  all:               EMPTY_METRICS,
  software_engineer: EMPTY_METRICS,
  data_scientist:    EMPTY_METRICS,
  early_warnings:    [],
}

// ── Module-level cache so the API is only called once per session ──
let _cache: DatasetPayload | null = null

export function useDataset(): UseDatasetResult {
  const [data,    setData]    = useState<DatasetPayload | null>(_cache)
  const [loading, setLoading] = useState(_cache === null)
  const [error,   setError]   = useState<string | null>(null)
  const [tick,    setTick]    = useState(0)

  useEffect(() => {
    if (_cache && tick === 0) {
      setData(_cache)
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetch("/api/dataset")
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json() as Promise<DatasetPayload>
      })
      .then(payload => {
        if (cancelled) return
        _cache = payload
        setData(payload)
        setLoading(false)
      })
      .catch(e => {
        if (cancelled) return
        console.error("[useDataset]", e)
        setError(String(e))
        setData(EMPTY_PAYLOAD)
        setLoading(false)
      })

    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick])

  return {
    data,
    loading,
    error,
    refetch: () => { _cache = null; setTick(t => t + 1) },
  }
}
