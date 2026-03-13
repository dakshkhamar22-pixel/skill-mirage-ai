import { NextRequest, NextResponse } from "next/server"

const ENDPOINT = "https://llm.blackbox.ai/chat/completions"
const HEADERS = {
  "customerId": "cus_T3DxrDDMaiRS6q",
  "Content-Type": "application/json",
  "Authorization": "Bearer xxx",
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {}
  try { body = await req.json() } catch { /* ignore */ }

  // ── Support both calling conventions ───────────────────────
  // Old (career-gps page): { message, role, topSkill, topCity, skills[] }
  // New (career-dashboard): { question, jobTitle, city, experience, riskScore, extractedSkills[], targetRole, missingSkills[] }
  const isNewFormat = "question" in body

  // ── Normalise fields ────────────────────────────────────────
  const userMessage: string   = isNewFormat
    ? (body.question as string ?? "")
    : (body.message as string ?? "")

  const currentRole: string   = isNewFormat
    ? (body.jobTitle as string ?? "your role")
    : (body.role as string ?? "your role")

  const targetRole: string    = isNewFormat
    ? (body.targetRole as string ?? "a higher-demand role")
    : currentRole

  const city: string          = isNewFormat
    ? (body.city as string ?? "India")
    : (body.topCity as string ?? "India")

  const experience: number    = isNewFormat ? (body.experience as number ?? 2) : 2
  const riskScore: number     = isNewFormat ? (body.riskScore as number ?? 60) : 60

  const extractedSkills: string[] = isNewFormat
    ? (body.extractedSkills as string[] ?? [])
    : []

  const missingSkillsArr: string[] = isNewFormat
    ? (body.missingSkills as string[] ?? [])
    : (() => {
        const raw = (body.skills as { name: string; status: string }[] ?? [])
        return raw.filter(s => s.status === "critical" || s.status === "missing").map(s => s.name)
      })()

  const haveSkillsArr: string[] = isNewFormat
    ? extractedSkills
    : (() => {
        const raw = (body.skills as { name: string; status: string }[] ?? [])
        return raw.filter(s => s.status === "have").map(s => s.name)
      })()

  const topSkill: string = isNewFormat ? (missingSkillsArr[0] ?? "Python") : (body.topSkill as string ?? "Python")

  // ── Build system prompt ──────────────────────────────────────
  const systemPrompt = `You are an expert AI Career Mentor for India's workforce reskilling programme.
Give concise, actionable advice in 3–5 sentences maximum. Be specific, encouraging, and ground all advice in Indian market realities.

USER PROFILE:
- Current Role: ${currentRole}
- Target Role: ${targetRole}
- City: ${city}
- Experience: ${experience} years
- AI Displacement Risk: ${riskScore}/100
- Skills they have: ${haveSkillsArr.join(", ") || "General skills"}
- Critical skills to learn: ${missingSkillsArr.join(", ") || "Data tools"}

GUIDELINES:
- Reference free government platforms (SWAYAM, NPTEL, PMKVY) when suggesting courses.
- Quote salary ranges in LPA for Indian context.
- Prioritise learning: SQL > Python > Data Visualization > Statistics > ML.
- Suggest a specific first step the user can take this week.
- Never give generic advice — always personalise to the user's actual gap.`

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: HEADERS,
      body: JSON.stringify({
        model: "openrouter/claude-sonnet-4",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user",   content: userMessage },
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    })

    if (!response.ok) throw new Error(`API error: ${response.status}`)

    const data  = await response.json()
    const text  = data.choices?.[0]?.message?.content?.trim()
               ?? fallbackReply(userMessage, currentRole, missingSkillsArr.join(", "), topSkill)

    // Return in both shapes so either caller can use it
    return NextResponse.json({ reply: text, answer: text })

  } catch (err) {
    console.error("[career-mentor]", err)
    const fb = fallbackReply(userMessage, currentRole, missingSkillsArr.join(", "), topSkill)
    return NextResponse.json({ reply: fb, answer: fb })
  }
}

function fallbackReply(message: string, role: string, criticalSkills: string, topSkill: string): string {
  const lower = message.toLowerCase()
  if (lower.includes("first") || lower.includes("start") || lower.includes("begin")) {
    return `Start with SQL — it appears in 78% of high-demand analyst job postings on Naukri and takes just 4–6 weeks on SWAYAM for free. Once you can query databases, add Python basics (NPTEL has a free 8-week course). These two skills alone will qualify you for roles paying ₹6–8 LPA.`
  }
  if (lower.includes("salary") || lower.includes("pay") || lower.includes("earn")) {
    return `As a ${role}, transitioning to a Data/Digital Analyst role can take your salary from ₹2.5–3.5 LPA to ₹6–8 LPA within 6–8 months. After adding ML skills (another 4 months), you can reach ₹12–18 LPA. The fastest salary jump comes from combining SQL + Power BI — recruiters value this combination highly.`
  }
  if (lower.includes("time") || lower.includes("long") || lower.includes("months")) {
    return `A realistic timeline: 3 months to land a Digital Operations or Junior Analyst role with SQL + Excel. By month 7 with Python + BI tools, you qualify for Data Analyst positions. Full transition to an AI-safe, high-demand role takes 10–12 months of consistent 8–10 hours per week of study.`
  }
  if (lower.includes("skill") || lower.includes("learn")) {
    return `Your critical missing skills are: ${criticalSkills}. Start with whichever appears most in your target job postings. ${topSkill} is currently the top skill demanded in India — if it is in your gap, prioritise it. NPTEL and SWAYAM offer free, IIT-certified courses that recruiters recognise.`
  }
  return `Based on Indian market signals, workers transitioning from ${role} see the best results starting with SQL and Excel automation on SWAYAM (free, 4 weeks). These skills immediately qualify you for Digital Operations roles at ₹4–5 LPA. Your critical gap is ${criticalSkills || "data tools"} — closing that gap is the fastest path to a safer career.`
}
