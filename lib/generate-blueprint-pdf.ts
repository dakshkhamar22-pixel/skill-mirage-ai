// Career Blueprint PDF Generator — uses jsPDF (client-side only)
// Called from the Career Dashboard when user clicks "Download Blueprint"

export interface BlueprintData {
  // User info
  jobTitle:        string
  city:            string
  experience:      number
  // Risk
  riskScore:       number
  riskLevel:       string
  // Skills
  existingSkills:  string[]
  missingSkills:   string[]
  // Career GPS roadmap
  roadmap:         { title: string; salary: string; risk: number; timeframe: string }[]
  // Weekly plan
  weekPlan:        { weeks: string; topic: string; hours: number; outcome: string; platform: string; courseName: string }[]
  // Salary projection
  salaryData:      { role: string; salary: number }[]
  // Simulation
  stayRisk:        number
  reskillRisk:     number
  salaryGrowth:    number
  // Progress
  completedWeeks:  number
  totalWeeks:      number
}

// ── Colour palette ──────────────────────────────────────────────
const C = {
  navy:    [15,  23,  42]  as [number,number,number],
  blue:    [91, 124, 255]  as [number,number,number],
  purple:  [124, 58, 237]  as [number,number,number],
  green:   [34, 197,  94]  as [number,number,number],
  red:     [244, 63,  94]  as [number,number,number],
  amber:   [245,158,  11]  as [number,number,number],
  white:   [255,255, 255]  as [number,number,number],
  light:   [248,250, 252]  as [number,number,number],
  grey:    [107,114, 128]  as [number,number,number],
  dark:    [31,  41,  55]  as [number,number,number],
  border:  [226,232, 240]  as [number,number,number],
}

function riskColor(score: number): [number,number,number] {
  if (score >= 70) return C.red
  if (score >= 45) return C.amber
  return C.green
}

export async function generateCareerBlueprintPDF(data: BlueprintData): Promise<void> {
  // Dynamic import — jsPDF is browser-only
  const { jsPDF } = await import("jspdf")

  const doc   = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const W     = 210   // page width mm
  const LMAR  = 16    // left margin
  const RMAR  = 16    // right margin
  const CW    = W - LMAR - RMAR  // content width
  let   y     = 0     // current Y cursor

  // ── Helpers ────────────────────────────────────────────────────
  const newPage = () => { doc.addPage(); y = 20 }

  const checkY = (needed: number) => { if (y + needed > 275) newPage() }

  const setFont = (style: "normal" | "bold", size: number, color = C.dark) => {
    doc.setFont("helvetica", style)
    doc.setFontSize(size)
    doc.setTextColor(...color)
  }

  const drawRect = (x: number, ry: number, w: number, h: number, color: [number,number,number], radius = 3) => {
    doc.setFillColor(...color)
    doc.roundedRect(x, ry, w, h, radius, radius, "F")
  }

  const drawLine = (x1: number, ry: number, x2: number, color = C.border) => {
    doc.setDrawColor(...color)
    doc.setLineWidth(0.3)
    doc.line(x1, ry, x2, ry)
  }

  const sectionHeader = (title: string, icon?: string) => {
    checkY(14)
    drawRect(LMAR, y, CW, 10, C.navy, 3)
    setFont("bold", 10, C.white)
    doc.text(`${icon ? icon + "  " : ""}${title}`, LMAR + 4, y + 6.8)
    y += 14
  }

  const labelValue = (label: string, value: string, lx = LMAR, ly = y, colW = CW / 2) => {
    setFont("normal", 8, C.grey)
    doc.text(label, lx, ly)
    setFont("bold", 9, C.dark)
    doc.text(value, lx, ly + 5)
    return ly + 10
  }

  const chip = (text: string, cx: number, cy: number, bg: [number,number,number], textColor = C.white) => {
    const tw  = doc.getTextWidth(text)
    const pw  = tw + 6
    drawRect(cx, cy - 4, pw, 6, bg, 2)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(7)
    doc.setTextColor(...textColor)
    doc.text(text, cx + 3, cy)
    return pw + 3
  }

  // ═══════════════════════════════════════════════════════════════
  // PAGE 1 — COVER
  // ═══════════════════════════════════════════════════════════════
  // Full-bleed header bar
  drawRect(0, 0, W, 55, C.navy, 0)

  // Logo / brand
  setFont("bold", 22, C.white)
  doc.text("Skills Mirage", LMAR, 20)
  setFont("normal", 9, [163, 181, 220])
  doc.text("India's Open Workforce Intelligence System", LMAR, 27)

  // Report title
  setFont("bold", 14, [91, 145, 255])
  doc.text("AI Career Blueprint", LMAR, 40)
  setFont("normal", 8, [163, 181, 220])
  doc.text(`Generated on ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}`, LMAR, 47)

  // Risk score circle (top-right)
  const rcx = W - 30, rcy = 27, rcr = 18
  const rcColor = riskColor(data.riskScore)
  doc.setFillColor(...rcColor)
  doc.circle(rcx, rcy, rcr, "F")
  doc.setFillColor(15, 23, 42)
  doc.circle(rcx, rcy, rcr - 3, "F")
  setFont("bold", 14, rcColor)
  doc.text(String(data.riskScore), rcx - (data.riskScore >= 100 ? 5 : 4), rcy + 2)
  setFont("normal", 6, C.white)
  doc.text("AI RISK", rcx - 5, rcy + 8)

  y = 65

  // ── USER PROFILE BAND ──────────────────────────────────────────
  drawRect(LMAR, y, CW, 26, C.light, 3)
  doc.setDrawColor(...C.border)
  doc.setLineWidth(0.3)
  doc.roundedRect(LMAR, y, CW, 26, 3, 3, "S")

  const colW3 = CW / 3
  labelValue("Job Title", data.jobTitle,   LMAR + 4,          y + 5, colW3)
  labelValue("City",      data.city,        LMAR + 4 + colW3,  y + 5, colW3)
  labelValue("Experience",`${data.experience} years`, LMAR + 4 + colW3 * 2, y + 5, colW3)
  y += 32

  // ── AI RISK SUMMARY ─────────────────────────────────────────────
  sectionHeader("AI Displacement Risk Analysis")

  // Risk bar
  const barH  = 6
  const barW  = CW
  drawRect(LMAR, y, barW, barH, C.border, 2)
  drawRect(LMAR, y, Math.min(barW, barW * (data.riskScore / 100)), barH, riskColor(data.riskScore), 2)
  setFont("bold", 9, riskColor(data.riskScore))
  doc.text(`Risk Score: ${data.riskScore}/100 — ${data.riskLevel}`, LMAR, y + 12)
  y += 20

  // Future simulation row
  const halfW = (CW - 4) / 2
  // Stay box
  drawRect(LMAR, y, halfW, 22, [255, 240, 240], 3)
  setFont("bold", 8, C.red)
  doc.text("Stay in Role — 5 yr risk", LMAR + 4, y + 7)
  setFont("bold", 18, C.red)
  doc.text(`${data.stayRisk}%`, LMAR + 4, y + 18)

  // Reskill box
  drawRect(LMAR + halfW + 4, y, halfW, 22, [240, 255, 244], 3)
  setFont("bold", 8, C.green)
  doc.text("After Reskilling", LMAR + halfW + 8, y + 7)
  setFont("bold", 18, C.green)
  doc.text(`${data.reskillRisk}%`, LMAR + halfW + 8, y + 18)
  y += 28

  // Salary growth callout
  drawRect(LMAR, y, CW, 10, [240, 248, 255], 3)
  setFont("bold", 9, C.blue)
  doc.text(`Salary Growth Potential: +${data.salaryGrowth}%  |  Progress: ${data.completedWeeks}/${data.totalWeeks} weeks completed`, LMAR + 4, y + 6.5)
  y += 16

  // ── SKILL GAP ───────────────────────────────────────────────────
  checkY(40)
  sectionHeader("Skill Gap Analysis")

  // Existing skills
  setFont("bold", 8, C.dark)
  doc.text("EXISTING SKILLS", LMAR, y)
  y += 5
  let cx = LMAR
  for (const sk of data.existingSkills.slice(0, 8)) {
    if (cx + 30 > LMAR + CW) { cx = LMAR; y += 8 }
    checkY(8)
    const w = chip(sk, cx, y, C.green)
    cx += w
  }
  y += 10

  setFont("bold", 8, C.dark)
  doc.text("CRITICAL SKILLS TO LEARN", LMAR, y)
  y += 5
  cx = LMAR
  for (const sk of data.missingSkills.slice(0, 8)) {
    if (cx + 30 > LMAR + CW) { cx = LMAR; y += 8 }
    checkY(8)
    const w = chip(sk, cx, y, C.red)
    cx += w
  }
  y += 14

  // ═══════════════════════════════════════════════════════════════
  // PAGE 2 — CAREER GPS ROADMAP + SALARY
  // ═══════════════════════════════════════════════════════════════
  newPage()
  sectionHeader("AI Career GPS Roadmap")

  for (let i = 0; i < data.roadmap.length; i++) {
    const step  = data.roadmap[i]
    const isLast = i === data.roadmap.length - 1
    checkY(24)

    // Step card
    const stColor = riskColor(step.risk)
    drawRect(LMAR, y, CW, 18, C.light, 3)
    doc.setDrawColor(...stColor)
    doc.setLineWidth(0.5)
    doc.roundedRect(LMAR, y, CW, 18, 3, 3, "S")

    // Step number circle
    doc.setFillColor(...stColor)
    doc.circle(LMAR + 9, y + 9, 6, "F")
    setFont("bold", 10, C.white)
    doc.text(String(i + 1), LMAR + 7, y + 10)

    // Title + timeframe
    setFont("bold", 10, C.dark)
    doc.text(step.title, LMAR + 20, y + 7)
    setFont("normal", 7.5, C.grey)
    doc.text(step.timeframe, LMAR + 20, y + 13)

    // Salary
    setFont("bold", 10, C.green)
    const sw = doc.getTextWidth(step.salary)
    doc.text(step.salary, LMAR + CW - sw - 16, y + 7)

    // Risk
    chip(`Risk ${step.risk}%`, LMAR + CW - 22, y + 10, stColor)

    y += 18

    // Arrow connector
    if (!isLast) {
      doc.setDrawColor(...C.blue)
      doc.setLineWidth(0.5)
      doc.line(LMAR + 9, y, LMAR + 9, y + 5)
      doc.line(LMAR + 7, y + 5, LMAR + 11, y + 5)  // arrow tip
      y += 7
    }
  }

  y += 8

  // ── SALARY PROJECTION ──────────────────────────────────────────
  checkY(40)
  sectionHeader("Salary Projection (LPA)")

  const maxSal   = Math.max(...data.salaryData.map(d => d.salary))
  const chartH   = 30
  const barWidth = Math.min(30, (CW - 10) / data.salaryData.length - 6)

  for (let i = 0; i < data.salaryData.length; i++) {
    const d      = data.salaryData[i]
    const bh     = (d.salary / maxSal) * chartH
    const bx     = LMAR + i * (barWidth + 6)
    const baseY  = y + chartH

    // Bar shadow
    drawRect(bx + 1, baseY - bh + 1, barWidth, bh, [200, 210, 240], 2)
    // Bar
    drawRect(bx, baseY - bh, barWidth, bh, C.blue, 2)
    // Value label
    setFont("bold", 7, C.blue)
    doc.text(`₹${d.salary}L`, bx, baseY - bh - 2)
    // Role label
    setFont("normal", 6, C.grey)
    const label = d.role.length > 10 ? d.role.slice(0, 10) + "…" : d.role
    doc.text(label, bx, baseY + 5)
  }
  y += chartH + 18

  // ═══════════════════════════════════════════════════════════════
  // PAGE 3 — WEEK-BY-WEEK LEARNING PLAN
  // ═══════════════════════════════════════════════════════════════
  newPage()
  sectionHeader("Week-by-Week Reskilling Roadmap")

  const PLATFORM_COLORS_PDF: Record<string, [number,number,number]> = {
    SWAYAM: C.green, NPTEL: C.blue, PMKVY: C.amber,
  }

  for (const w of data.weekPlan) {
    checkY(22)
    const isCompleted = false  // static in PDF
    const bg: [number,number,number] = isCompleted ? [240, 255, 244] : C.light

    drawRect(LMAR, y, CW, 18, bg, 3)
    doc.setDrawColor(...C.border)
    doc.setLineWidth(0.3)
    doc.roundedRect(LMAR, y, CW, 18, 3, 3, "S")

    // Week badge
    const pc = PLATFORM_COLORS_PDF[w.platform] ?? C.blue
    chip(`Wk ${w.weeks}`, LMAR + 3, y + 7, pc)

    setFont("bold", 9, C.dark)
    doc.text(w.topic, LMAR + 26, y + 7)

    setFont("normal", 7.5, C.grey)
    doc.text(`${w.hours}h/week  ·  ${w.platform}: ${w.courseName}`, LMAR + 26, y + 13)

    setFont("normal", 7.5, [100, 140, 100])
    const outcome = w.outcome.length > 55 ? w.outcome.slice(0, 55) + "…" : w.outcome
    doc.text(outcome, LMAR + CW - doc.getTextWidth(outcome) - 4, y + 13)

    y += 22
  }

  // ═══════════════════════════════════════════════════════════════
  // FOOTER on every page
  // ═══════════════════════════════════════════════════════════════
  const totalPages = doc.getNumberOfPages()
  for (let pg = 1; pg <= totalPages; pg++) {
    doc.setPage(pg)
    drawLine(LMAR, 285, W - RMAR)
    setFont("normal", 7, C.grey)
    doc.text("Skills Mirage — AI Career Blueprint   |   India's Open Workforce Intelligence System", LMAR, 290)
    doc.text(`Page ${pg} / ${totalPages}`, W - RMAR - 14, 290)
  }

  // ── Save ────────────────────────────────────────────────────────
  doc.save("career-blueprint.pdf")
}
