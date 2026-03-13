"use client"

import { createContext, useContext, useState, useEffect, useCallback } from "react"

// ── Shape of data passed from Layer 2 → Career Dashboard ────────
export interface CareerProfile {
  jobTitle:        string
  city:            string
  experience:      number
  extractedSkills: string[]
  riskScore:       number
  riskLevel:       string
  riskExplanation: string
  cityTrend:       string
  writeup:         string
  // Extended market context fields
  avgSalary:       number   // city avg salary in LPA
  hiringGrowth:    number   // city growth pct (can be negative)
  marketContext:   string   // human-readable market summary
}

interface CareerContextValue {
  profile:     CareerProfile | null
  isHydrated:  boolean
  setProfile:  (p: CareerProfile) => void
  clearProfile: () => void
}

const STORAGE_KEY = "skills_mirage_career_profile"

const CareerContext = createContext<CareerContextValue>({
  profile:      null,
  isHydrated:   false,
  setProfile:   () => {},
  clearProfile: () => {},
})

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<CareerProfile | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  // Hydrate from localStorage on mount — also accepts legacy "careerData" key
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem("careerData")
      if (raw) setProfileState(JSON.parse(raw))
    } catch {
      // ignore corrupt storage
    } finally {
      setIsHydrated(true)
    }
  }, [])

  const setProfile = useCallback((p: CareerProfile) => {
    setProfileState(p)
    try {
      const serialised = JSON.stringify(p)
      // Write to both keys so legacy code that reads "careerData" still works
      localStorage.setItem(STORAGE_KEY, serialised)
      localStorage.setItem("careerData",  serialised)
    } catch {}
  }, [])

  const clearProfile = useCallback(() => {
    setProfileState(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem("careerData")
    } catch {}
  }, [])

  return (
    <CareerContext.Provider value={{ profile, isHydrated, setProfile, clearProfile }}>
      {children}
    </CareerContext.Provider>
  )
}

export function useCareerProfile() {
  return useContext(CareerContext)
}
