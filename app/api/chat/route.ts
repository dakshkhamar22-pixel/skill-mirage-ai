import { NextRequest, NextResponse } from "next/server"
import { CITIES, AI_VULNERABILITY_SCORES, RISING_SKILLS, DISPLACEMENT_WARNINGS, calculateRiskScore } from "@/lib/data"

const BLACKBOX_ENDPOINT = "https://llm.blackbox.ai/chat/completions"
const BLACKBOX_HEADERS = {
  "customerId": "cus_T3DxrDDMaiRS6q",
  "Content-Type": "application/json",
  "Authorization": "Bearer xxx",
}

function buildSystemContext(profile: { job_title?: string; city?: string; experience?: number; writeup?: string } | null): string {
  const riskCalc = profile?.job_title && profile?.city && profile?.experience !== undefined && profile?.writeup
    ? calculateRiskScore({ job_title: profile.job_title, city: profile.city, experience: profile.experience, writeup: profile.writeup })
    : null

  const topVulnerable = AI_VULNERABILITY_SCORES.filter(s => s.level === "Critical" || s.level === "High").slice(0, 6)
  const topRising = RISING_SKILLS.slice(0, 8).map(s => s.skill).join(", ")
  const warnings = DISPLACEMENT_WARNINGS.map(w => `${w.role} in ${w.city}: ${w.decline_30d}% decline, ${w.jobs_at_risk.toLocaleString()} jobs at risk`).join("; ")
  const cityStats = CITIES.slice(0, 8).map(c => `${c.city}: ${c.job_count.toLocaleString()} jobs, ${c.growth_pct > 0 ? "+" : ""}${c.growth_pct}% growth, AI vulnerability ${c.ai_vulnerability}`).join("; ")

  return `You are the Skills Mirage Intelligence Engine — India's AI-powered workforce advisor. You have access to LIVE job market data from 25 Indian cities.

LIVE SYSTEM DATA (as of today):
- Total indexed jobs: 434,718 across 25 Indian cities
- Top rising skills: ${topRising}
- Displacement alerts: ${warnings}
- City stats: ${cityStats}
- Vulnerable roles: ${topVulnerable.map(r => `${r.role} (${r.city}): Score ${r.score}/100, hiring decline ${r.hiring_decline_pct}%`).join("; ")}

${riskCalc ? `
USER PROFILE (currently logged in):
- Role: ${profile?.job_title} | City: ${profile?.city} | Experience: ${profile?.experience} years
- AI Risk Score: ${riskCalc.score}/100 (${riskCalc.level})
- Explanation: ${riskCalc.explanation}
- City Trend: ${riskCalc.city_trend}
` : "No user profile loaded yet."}

INSTRUCTIONS:
- Answer ONLY using data from this system. Do NOT invent numbers.
- Respond in the same language the user writes in (English or Hindi).
- Be specific, cite city names, % figures, course names.
- Keep answers concise (3-5 sentences max unless a list is needed).
- For Hindi questions, answer fully in Hindi using Devanagari script.
- For reskilling, recommend SWAYAM/NPTEL/PMKVY courses specifically.
- Never say you are an AI assistant from any external company.`
}

export async function POST(req: NextRequest) {
  try {
    const { messages, profile } = await req.json()
    const systemContext = buildSystemContext(profile)

    const response = await fetch(BLACKBOX_ENDPOINT, {
      method: "POST",
      headers: BLACKBOX_HEADERS,
      body: JSON.stringify({
        model: "openrouter/claude-sonnet-4",
        messages: [
          { role: "system", content: systemContext },
          ...messages.slice(-10),
        ],
        temperature: 0.4,
        max_tokens: 600,
      }),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content ?? "Unable to fetch response from intelligence engine."

    return NextResponse.json({ content })
  } catch (error) {
    console.error("[v0] Chat API error:", error)
    return NextResponse.json(
      { content: "The intelligence engine is temporarily unavailable. Please try again in a moment." },
      { status: 500 }
    )
  }
}
