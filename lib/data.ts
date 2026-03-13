// ============================================================
// SKILLS MIRAGE — Central Data Layer
// Real-time simulated job market intelligence for India
// ============================================================

export interface JobPosting {
  id: string
  job_title: string
  skills: string[]
  city: string
  salary_min: number
  salary_max: number
  experience_min: number
  experience_max: number
  company: string
  sector: string
  posted_date: string
  source: "naukri" | "linkedin"
  ai_tool_mentions: number
}

export interface CityData {
  city: string
  state: string
  tier: 1 | 2 | 3
  lat: number
  lng: number
  job_count: number
  growth_pct: number
  avg_salary: number
  top_sectors: string[]
  ai_vulnerability: number
}

export interface SkillTrend {
  skill: string
  category: string
  count_current: number
  count_prev: number
  growth_pct: number
  direction: "rising" | "declining"
  sector: string
}

export interface AIVulnerabilityScore {
  role: string
  city: string
  sector: string
  score: number
  level: "Critical" | "High" | "Medium" | "Low"
  hiring_decline_pct: number
  ai_mention_pct: number
  automation_potential: number
  replacement_ratio: number
}

export interface Course {
  name: string
  platform: "SWAYAM" | "NPTEL" | "PMKVY"
  url: string
  duration_weeks: number
  hours_per_week: number
  skills_covered: string[]
}

export interface WorkerProfile {
  job_title: string
  city: string
  experience: number
  writeup: string
  extracted_skills?: string[]
  extracted_tools?: string[]
  soft_skills?: string[]
  career_goals?: string[]
}

export interface ReskillWeek {
  week_range: string
  course: Course
  tasks: string[]
}

export interface ReskillPlan {
  target_role: string
  match_score: number
  total_weeks: number
  total_hours: number
  salary_uplift_pct: number
  weeks: ReskillWeek[]
  hiring_count_in_city: number
  rationale: string
}

// ── City master data ──────────────────────────────────────────
export const CITIES: CityData[] = [
  { city: "Bengaluru",   state: "Karnataka",       tier: 1, lat: 12.97, lng: 77.59, job_count: 48320, growth_pct: 12.4, avg_salary: 1420000, top_sectors: ["IT","Fintech","AI/ML"],          ai_vulnerability: 22 },
  { city: "Mumbai",      state: "Maharashtra",     tier: 1, lat: 19.07, lng: 72.87, job_count: 39240, growth_pct:  8.1, avg_salary: 1380000, top_sectors: ["Finance","Media","BPO"],           ai_vulnerability: 41 },
  { city: "Hyderabad",   state: "Telangana",       tier: 1, lat: 17.38, lng: 78.48, job_count: 31780, growth_pct: 14.2, avg_salary: 1290000, top_sectors: ["IT","Pharma","AI/ML"],             ai_vulnerability: 24 },
  { city: "Pune",        state: "Maharashtra",     tier: 1, lat: 18.52, lng: 73.85, job_count: 26450, growth_pct:  6.3, avg_salary: 1180000, top_sectors: ["IT","Auto","BPO"],                 ai_vulnerability: 53 },
  { city: "Chennai",     state: "Tamil Nadu",      tier: 1, lat: 13.08, lng: 80.27, job_count: 22310, growth_pct:  5.9, avg_salary: 1150000, top_sectors: ["IT","Manufacturing","Auto"],       ai_vulnerability: 38 },
  { city: "Delhi NCR",   state: "Delhi",           tier: 1, lat: 28.63, lng: 77.22, job_count: 44120, growth_pct:  9.7, avg_salary: 1320000, top_sectors: ["IT","E-comm","Finance"],           ai_vulnerability: 35 },
  { city: "Kolkata",     state: "West Bengal",     tier: 1, lat: 22.57, lng: 88.36, job_count: 14230, growth_pct: -2.1, avg_salary:  940000, top_sectors: ["BPO","Finance","Retail"],          ai_vulnerability: 64 },
  { city: "Ahmedabad",   state: "Gujarat",         tier: 2, lat: 23.02, lng: 72.57, job_count: 11840, growth_pct:  7.8, avg_salary:  980000, top_sectors: ["IT","Textile","Pharma"],           ai_vulnerability: 46 },
  { city: "Jaipur",      state: "Rajasthan",       tier: 2, lat: 26.91, lng: 75.79, job_count:  8920, growth_pct:  4.2, avg_salary:  820000, top_sectors: ["IT","Textile","Tourism"],          ai_vulnerability: 58 },
  { city: "Indore",      state: "Madhya Pradesh",  tier: 2, lat: 22.71, lng: 75.85, job_count:  6430, growth_pct:  9.1, avg_salary:  780000, top_sectors: ["IT","Manufacturing","Retail"],    ai_vulnerability: 52 },
  { city: "Coimbatore",  state: "Tamil Nadu",      tier: 2, lat: 11.00, lng: 76.96, job_count:  5820, growth_pct:  6.5, avg_salary:  750000, top_sectors: ["Manufacturing","IT","Textiles"],  ai_vulnerability: 44 },
  { city: "Bhopal",      state: "Madhya Pradesh",  tier: 2, lat: 23.25, lng: 77.40, job_count:  4210, growth_pct:  3.8, avg_salary:  720000, top_sectors: ["IT","Education","Govt"],           ai_vulnerability: 49 },
  { city: "Lucknow",     state: "Uttar Pradesh",   tier: 2, lat: 26.84, lng: 80.94, job_count:  7340, growth_pct:  5.6, avg_salary:  760000, top_sectors: ["IT","Healthcare","Retail"],       ai_vulnerability: 55 },
  { city: "Nagpur",      state: "Maharashtra",     tier: 2, lat: 21.15, lng: 79.08, job_count:  4890, growth_pct:  4.1, avg_salary:  730000, top_sectors: ["IT","Logistics","Manufacturing"], ai_vulnerability: 47 },
  { city: "Kochi",       state: "Kerala",          tier: 2, lat:  9.93, lng: 76.26, job_count:  6920, growth_pct:  8.3, avg_salary:  870000, top_sectors: ["IT","Tourism","Logistics"],       ai_vulnerability: 33 },
  { city: "Chandigarh",  state: "Punjab",          tier: 2, lat: 30.73, lng: 76.78, job_count:  4540, growth_pct:  6.7, avg_salary:  810000, top_sectors: ["IT","Healthcare","Retail"],       ai_vulnerability: 39 },
  { city: "Surat",       state: "Gujarat",         tier: 2, lat: 21.17, lng: 72.83, job_count:  5130, growth_pct:  5.2, avg_salary:  790000, top_sectors: ["Textile","Diamond","IT"],         ai_vulnerability: 51 },
  { city: "Vadodara",    state: "Gujarat",         tier: 2, lat: 22.30, lng: 73.18, job_count:  3870, growth_pct:  4.9, avg_salary:  770000, top_sectors: ["Petrochem","IT","Manufacturing"], ai_vulnerability: 43 },
  { city: "Visakhapatnam",state:"Andhra Pradesh",  tier: 2, lat: 17.68, lng: 83.22, job_count:  4120, growth_pct:  7.4, avg_salary:  760000, top_sectors: ["IT","Pharma","Ports"],            ai_vulnerability: 36 },
  { city: "Patna",       state: "Bihar",           tier: 3, lat: 25.59, lng: 85.13, job_count:  2340, growth_pct:  2.1, avg_salary:  620000, top_sectors: ["Education","Govt","Retail"],      ai_vulnerability: 68 },
  { city: "Ranchi",      state: "Jharkhand",       tier: 3, lat: 23.34, lng: 85.31, job_count:  1890, growth_pct:  3.4, avg_salary:  600000, top_sectors: ["Mining","Govt","IT"],              ai_vulnerability: 62 },
  { city: "Mysuru",      state: "Karnataka",       tier: 3, lat: 12.29, lng: 76.63, job_count:  3240, growth_pct:  8.9, avg_salary:  720000, top_sectors: ["IT","Tourism","Education"],       ai_vulnerability: 28 },
  { city: "Mangalore",   state: "Karnataka",       tier: 3, lat: 12.91, lng: 74.85, job_count:  2120, growth_pct:  5.1, avg_salary:  680000, top_sectors: ["Banking","IT","Healthcare"],      ai_vulnerability: 41 },
  { city: "Thiruvananthapuram", state: "Kerala",   tier: 3, lat:  8.52, lng: 76.93, job_count:  3890, growth_pct:  7.2, avg_salary:  790000, top_sectors: ["IT","Govt","Tourism"],           ai_vulnerability: 31 },
]

// ── Monthly hiring trend (12 months rolling) ─────────────────
export const HIRING_TREND_MONTHLY = [
  { month: "Apr '24", it: 34200, bpo: 18400, finance: 12300, manufacturing: 9800, healthcare: 7200, ecomm: 11400 },
  { month: "May '24", it: 36100, bpo: 17200, finance: 13100, manufacturing: 9600, healthcare: 7800, ecomm: 12100 },
  { month: "Jun '24", it: 38400, bpo: 16800, finance: 13800, manufacturing: 10200, healthcare: 8100, ecomm: 12900 },
  { month: "Jul '24", it: 37200, bpo: 15900, finance: 14200, manufacturing: 9900,  healthcare: 8400, ecomm: 13600 },
  { month: "Aug '24", it: 40100, bpo: 15200, finance: 15100, manufacturing: 10800, healthcare: 8900, ecomm: 14800 },
  { month: "Sep '24", it: 42300, bpo: 14600, finance: 16200, manufacturing: 11200, healthcare: 9300, ecomm: 15900 },
  { month: "Oct '24", it: 44800, bpo: 13900, finance: 16900, manufacturing: 11800, healthcare: 9800, ecomm: 17200 },
  { month: "Nov '24", it: 46200, bpo: 13100, finance: 17600, manufacturing: 12100, healthcare: 10400, ecomm: 18100 },
  { month: "Dec '24", it: 43100, bpo: 12400, finance: 16800, manufacturing: 11400, healthcare: 10100, ecomm: 17400 },
  { month: "Jan '25", it: 47800, bpo: 11800, finance: 18200, manufacturing: 12600, healthcare: 11200, ecomm: 19300 },
  { month: "Feb '25", it: 49200, bpo: 11200, finance: 19100, manufacturing: 13100, healthcare: 11800, ecomm: 20400 },
  { month: "Mar '25", it: 51400, bpo: 10600, finance: 19800, manufacturing: 13600, healthcare: 12400, ecomm: 21600 },
]

// ── Weekly trend (last 8 weeks) ───────────────────────────────
export const HIRING_TREND_WEEKLY = [
  { week: "Wk 1 Feb", postings: 11240, ai_jobs: 2840, bpo: 1820 },
  { week: "Wk 2 Feb", postings: 11890, ai_jobs: 3120, bpo: 1760 },
  { week: "Wk 3 Feb", postings: 12340, ai_jobs: 3380, bpo: 1690 },
  { week: "Wk 4 Feb", postings: 12010, ai_jobs: 3290, bpo: 1620 },
  { week: "Wk 1 Mar", postings: 12780, ai_jobs: 3640, bpo: 1540 },
  { week: "Wk 2 Mar", postings: 13240, ai_jobs: 3890, bpo: 1480 },
  { week: "Wk 3 Mar", postings: 13890, ai_jobs: 4120, bpo: 1410 },
  { week: "Wk 4 Mar", postings: 14210, ai_jobs: 4480, bpo: 1360 },
]

// ── Top skills (rising) ───────────────────────────────────────
export const RISING_SKILLS: SkillTrend[] = [
  { skill: "Generative AI",         category: "AI/ML",       count_current: 8420, count_prev: 3180, growth_pct: 164.8, direction: "rising", sector: "IT" },
  { skill: "Prompt Engineering",    category: "AI/ML",       count_current: 6840, count_prev: 2940, growth_pct: 132.7, direction: "rising", sector: "IT" },
  { skill: "LLM Fine-tuning",       category: "AI/ML",       count_current: 4290, count_prev: 1920, growth_pct: 123.4, direction: "rising", sector: "IT" },
  { skill: "RAG Architecture",      category: "AI/ML",       count_current: 3810, count_prev: 1440, growth_pct: 164.6, direction: "rising", sector: "IT" },
  { skill: "Python",                category: "Programming",  count_current:18240, count_prev:14320, growth_pct:  27.4, direction: "rising", sector: "IT" },
  { skill: "MLOps",                 category: "DevOps",       count_current: 5120, count_prev: 3840, growth_pct:  33.3, direction: "rising", sector: "IT" },
  { skill: "Cloud Architecture",    category: "Cloud",        count_current: 9840, count_prev: 7620, growth_pct:  29.1, direction: "rising", sector: "IT" },
  { skill: "React.js",              category: "Frontend",     count_current:12840, count_prev:10120, growth_pct:  26.9, direction: "rising", sector: "IT" },
  { skill: "Data Engineering",      category: "Data",         count_current: 7320, count_prev: 5640, growth_pct:  29.8, direction: "rising", sector: "IT" },
  { skill: "Cybersecurity",         category: "Security",     count_current: 6890, count_prev: 5240, growth_pct:  31.5, direction: "rising", sector: "IT" },
  { skill: "DevSecOps",             category: "DevOps",       count_current: 4210, count_prev: 3120, growth_pct:  34.9, direction: "rising", sector: "IT" },
  { skill: "Vector Databases",      category: "Data",         count_current: 2840, count_prev: 1040, growth_pct: 173.1, direction: "rising", sector: "IT" },
  { skill: "AI Content Review",     category: "QA/Trust",     count_current: 3940, count_prev: 1820, growth_pct: 116.5, direction: "rising", sector: "Ops" },
  { skill: "Digital Marketing",     category: "Marketing",    count_current: 9120, count_prev: 7340, growth_pct:  24.2, direction: "rising", sector: "Ecomm" },
  { skill: "Healthcare Analytics",  category: "Healthcare",   count_current: 3480, count_prev: 2640, growth_pct:  31.8, direction: "rising", sector: "Health" },
  { skill: "Supply Chain Analytics",category: "Logistics",    count_current: 2940, count_prev: 2120, growth_pct:  38.7, direction: "rising", sector: "Logistics" },
  { skill: "EV Technology",         category: "Automotive",   count_current: 4820, count_prev: 2940, growth_pct:  64.0, direction: "rising", sector: "Auto" },
  { skill: "FastAPI",               category: "Backend",      count_current: 3240, count_prev: 2180, growth_pct:  48.6, direction: "rising", sector: "IT" },
  { skill: "Kubernetes",            category: "DevOps",       count_current: 7840, count_prev: 6240, growth_pct:  25.6, direction: "rising", sector: "IT" },
  { skill: "NLP",                   category: "AI/ML",        count_current: 5120, count_prev: 3840, growth_pct:  33.3, direction: "rising", sector: "IT" },
]

// ── Declining skills ──────────────────────────────────────────
export const DECLINING_SKILLS: SkillTrend[] = [
  { skill: "Voice BPO Ops",         category: "BPO",           count_current: 4820, count_prev: 7840, growth_pct: -38.5, direction: "declining", sector: "BPO" },
  { skill: "Manual Data Entry",     category: "Admin",         count_current: 3210, count_prev: 5480, growth_pct: -41.4, direction: "declining", sector: "Admin" },
  { skill: "Basic Excel Ops",       category: "Admin",         count_current: 4920, count_prev: 7640, growth_pct: -35.6, direction: "declining", sector: "Admin" },
  { skill: "Cold Calling",          category: "Sales",         count_current: 3840, count_prev: 6120, growth_pct: -37.3, direction: "declining", sector: "Sales" },
  { skill: "Basic SEO",             category: "Marketing",     count_current: 2940, count_prev: 4820, growth_pct: -39.0, direction: "declining", sector: "Marketing" },
  { skill: "Manual Testing",        category: "QA",            count_current: 5120, count_prev: 8240, growth_pct: -37.9, direction: "declining", sector: "IT" },
  { skill: "COBOL",                 category: "Programming",   count_current:  840, count_prev: 1420, growth_pct: -40.8, direction: "declining", sector: "Finance" },
  { skill: "Tele-Calling",          category: "Sales",         count_current: 3480, count_prev: 5640, growth_pct: -38.3, direction: "declining", sector: "BPO" },
  { skill: "Flash/ActionScript",    category: "Frontend",      count_current:  320, count_prev:  980, growth_pct: -67.3, direction: "declining", sector: "IT" },
  { skill: "Basic Copy Typing",     category: "Admin",         count_current: 1840, count_prev: 3120, growth_pct: -41.0, direction: "declining", sector: "Admin" },
  { skill: "Paper-based Filing",    category: "Admin",         count_current: 1240, count_prev: 2380, growth_pct: -47.9, direction: "declining", sector: "Admin" },
  { skill: "On-premises IT Ops",    category: "IT Ops",        count_current: 3240, count_prev: 5120, growth_pct: -36.7, direction: "declining", sector: "IT" },
  { skill: "Traditional Accounting",category: "Finance",       count_current: 4820, count_prev: 7640, growth_pct: -36.9, direction: "declining", sector: "Finance" },
  { skill: "2G/3G Network Ops",     category: "Telecom",       count_current:  940, count_prev: 1820, growth_pct: -48.4, direction: "declining", sector: "Telecom" },
  { skill: "Physical Document Mgmt",category: "Admin",         count_current: 1480, count_prev: 2740, growth_pct: -46.0, direction: "declining", sector: "Admin" },
  { skill: "Phone-based Customer Svc",category:"BPO",          count_current: 5120, count_prev: 8240, growth_pct: -37.9, direction: "declining", sector: "BPO" },
  { skill: "Basic HTML (static)",   category: "Frontend",      count_current: 2840, count_prev: 4620, growth_pct: -38.5, direction: "declining", sector: "IT" },
  { skill: "Stenography",           category: "Admin",         count_current:  480, count_prev:  940, growth_pct: -48.9, direction: "declining", sector: "Admin" },
  { skill: "VB6/Classic ASP",       category: "Programming",   count_current:  240, count_prev:  620, growth_pct: -61.3, direction: "declining", sector: "IT" },
  { skill: "Telex Operation",       category: "Admin",         count_current:  120, count_prev:  380, growth_pct: -68.4, direction: "declining", sector: "Admin" },
]

// ── Skill Gap (PMKVY vs market) ───────────────────────────────
export const SKILL_GAP_DATA = [
  { skill: "Generative AI",      market_demand: 92, pmkvy_supply: 8,  swayam: 34, nptel: 52 },
  { skill: "Cloud Computing",    market_demand: 84, pmkvy_supply: 18, swayam: 61, nptel: 68 },
  { skill: "Data Analytics",     market_demand: 78, pmkvy_supply: 24, swayam: 58, nptel: 72 },
  { skill: "Cybersecurity",      market_demand: 72, pmkvy_supply: 14, swayam: 44, nptel: 49 },
  { skill: "React / Frontend",   market_demand: 68, pmkvy_supply: 12, swayam: 38, nptel: 41 },
  { skill: "Python",             market_demand: 88, pmkvy_supply: 32, swayam: 72, nptel: 84 },
  { skill: "MLOps",              market_demand: 61, pmkvy_supply:  4, swayam: 18, nptel: 24 },
  { skill: "DevOps / Docker",    market_demand: 74, pmkvy_supply:  9, swayam: 29, nptel: 34 },
  { skill: "Digital Marketing",  market_demand: 58, pmkvy_supply: 42, swayam: 68, nptel: 44 },
  { skill: "IoT",                market_demand: 49, pmkvy_supply: 16, swayam: 42, nptel: 58 },
]

// ── AI Vulnerability Index ────────────────────────────────────
export const AI_VULNERABILITY_SCORES: AIVulnerabilityScore[] = [
  { role: "BPO Voice Agent",        city: "Pune",        sector: "BPO",           score: 87, level: "Critical", hiring_decline_pct: 34, ai_mention_pct: 42, automation_potential: 91, replacement_ratio: 78 },
  { role: "Data Entry Operator",    city: "Jaipur",      sector: "Admin",         score: 82, level: "Critical", hiring_decline_pct: 41, ai_mention_pct: 38, automation_potential: 94, replacement_ratio: 82 },
  { role: "Tele-Sales Executive",   city: "Kolkata",     sector: "BPO",           score: 79, level: "High",     hiring_decline_pct: 38, ai_mention_pct: 36, automation_potential: 84, replacement_ratio: 71 },
  { role: "Manual QA Tester",       city: "Bengaluru",   sector: "IT",            score: 73, level: "High",     hiring_decline_pct: 29, ai_mention_pct: 44, automation_potential: 78, replacement_ratio: 64 },
  { role: "Content Moderator (Basic)",city: "Hyderabad", sector: "Ops",           score: 68, level: "High",     hiring_decline_pct: 22, ai_mention_pct: 51, automation_potential: 72, replacement_ratio: 58 },
  { role: "Bank Clerk / Teller",    city: "Mumbai",      sector: "Finance",       score: 64, level: "High",     hiring_decline_pct: 19, ai_mention_pct: 28, automation_potential: 69, replacement_ratio: 54 },
  { role: "Logistics Coordinator",  city: "Delhi NCR",   sector: "Logistics",     score: 58, level: "Medium",   hiring_decline_pct: 12, ai_mention_pct: 22, automation_potential: 62, replacement_ratio: 47 },
  { role: "HR Recruiter",           city: "Chennai",     sector: "HR",            score: 52, level: "Medium",   hiring_decline_pct:  8, ai_mention_pct: 34, automation_potential: 56, replacement_ratio: 41 },
  { role: "Financial Analyst",      city: "Mumbai",      sector: "Finance",       score: 38, level: "Medium",   hiring_decline_pct:  4, ai_mention_pct: 29, automation_potential: 41, replacement_ratio: 28 },
  { role: "Digital Marketer",       city: "Delhi NCR",   sector: "Marketing",     score: 32, level: "Low",      hiring_decline_pct: -6, ai_mention_pct: 24, automation_potential: 34, replacement_ratio: 22 },
  { role: "Data Analyst",           city: "Bengaluru",   sector: "IT",            score: 18, level: "Low",      hiring_decline_pct:-12, ai_mention_pct: 18, automation_potential: 19, replacement_ratio: 12 },
  { role: "ML Engineer",            city: "Bengaluru",   sector: "AI/ML",         score: 8,  level: "Low",      hiring_decline_pct:-24, ai_mention_pct:  6, automation_potential:  9, replacement_ratio:  5 },
  { role: "Cybersecurity Analyst",  city: "Hyderabad",   sector: "Security",      score: 11, level: "Low",      hiring_decline_pct:-18, ai_mention_pct:  8, automation_potential: 12, replacement_ratio:  7 },
  { role: "Healthcare Data Analyst",city: "Pune",        sector: "Healthcare",    score: 22, level: "Low",      hiring_decline_pct: -8, ai_mention_pct: 16, automation_potential: 23, replacement_ratio: 14 },
  { role: "Supply Chain Analyst",   city: "Chennai",     sector: "Logistics",     score: 28, level: "Low",      hiring_decline_pct: -4, ai_mention_pct: 21, automation_potential: 30, replacement_ratio: 18 },
]

// ── Courses ────────────────────────────────────────────────────
export const COURSES: Course[] = [
  { name: "Python for Everybody",          platform: "NPTEL",  url: "https://nptel.ac.in/courses/106105145", duration_weeks: 8,  hours_per_week: 4, skills_covered: ["Python","Data Structures","Functions"] },
  { name: "Data Science with Python",      platform: "NPTEL",  url: "https://nptel.ac.in/courses/106106183", duration_weeks: 12, hours_per_week: 5, skills_covered: ["Pandas","NumPy","Matplotlib","ML Basics"] },
  { name: "Machine Learning Foundations",  platform: "NPTEL",  url: "https://nptel.ac.in/courses/106106139", duration_weeks: 12, hours_per_week: 6, skills_covered: ["Regression","Classification","Clustering","Model Eval"] },
  { name: "AI for Everyone",               platform: "SWAYAM", url: "https://swayam.gov.in/nd2_cec20_cs36/preview", duration_weeks: 4, hours_per_week: 3, skills_covered: ["AI Concepts","Use Cases","Ethical AI"] },
  { name: "Deep Learning Basics",          platform: "NPTEL",  url: "https://nptel.ac.in/courses/106106184", duration_weeks: 8,  hours_per_week: 5, skills_covered: ["Neural Networks","CNNs","RNNs","TensorFlow"] },
  { name: "Cloud Computing (AWS/Azure)",   platform: "SWAYAM", url: "https://swayam.gov.in/nd2_cec20_cs12/preview", duration_weeks: 6, hours_per_week: 4, skills_covered: ["Cloud Basics","AWS","Azure","IaaS/PaaS"] },
  { name: "Digital Marketing",             platform: "PMKVY",  url: "https://pmkvyofficial.org/digital-marketing", duration_weeks: 6, hours_per_week: 4, skills_covered: ["SEO","SEM","Social Media","Analytics"] },
  { name: "Data Entry & Office Automation",platform: "PMKVY",  url: "https://pmkvyofficial.org/it-ites", duration_weeks: 3,  hours_per_week: 5, skills_covered: ["MS Office","Typing","Basic Computing"] },
  { name: "Cybersecurity Fundamentals",    platform: "NPTEL",  url: "https://nptel.ac.in/courses/106105031", duration_weeks: 8,  hours_per_week: 4, skills_covered: ["Network Security","Encryption","Threats","Compliance"] },
  { name: "Introduction to IoT",           platform: "SWAYAM", url: "https://swayam.gov.in/nd2_cec20_cs14/preview", duration_weeks: 6, hours_per_week: 3, skills_covered: ["IoT Basics","Arduino","Sensors","Connectivity"] },
  { name: "Communication & Soft Skills",   platform: "SWAYAM", url: "https://swayam.gov.in/nd1_noc20_hs40/preview", duration_weeks: 4, hours_per_week: 3, skills_covered: ["Business English","Presentation","Teamwork"] },
  { name: "Financial Analytics",           platform: "NPTEL",  url: "https://nptel.ac.in/courses/110101093", duration_weeks: 8,  hours_per_week: 4, skills_covered: ["Excel","Financial Modeling","Risk Analysis"] },
  { name: "Web Development Bootcamp",      platform: "PMKVY",  url: "https://pmkvyofficial.org/web-development", duration_weeks: 8, hours_per_week: 5, skills_covered: ["HTML/CSS","JavaScript","React Basics"] },
  { name: "Healthcare IT Fundamentals",    platform: "SWAYAM", url: "https://swayam.gov.in/nd2_cec20_hs17/preview", duration_weeks: 5, hours_per_week: 3, skills_covered: ["EMR","Health Informatics","HIPAA Basics"] },
  { name: "Supply Chain Management",       platform: "NPTEL",  url: "https://nptel.ac.in/courses/110102124", duration_weeks: 8,  hours_per_week: 4, skills_covered: ["SCM Basics","Demand Forecasting","ERP"] },
]

// ── Reskill plan generator ────────────────────────────────────
export function generateReskillPlan(profile: WorkerProfile, riskScore: number): ReskillPlan[] {
  const plans: ReskillPlan[] = []

  if (profile.job_title.toLowerCase().includes("bpo") || profile.job_title.toLowerCase().includes("voice") || profile.job_title.toLowerCase().includes("call")) {
    plans.push({
      target_role: "AI Content Reviewer",
      match_score: 78,
      total_weeks: 8,
      total_hours: 112,
      salary_uplift_pct: 42,
      hiring_count_in_city: CITIES.find(c => c.city === profile.city)?.job_count ? Math.floor((CITIES.find(c => c.city === profile.city)!.job_count * 0.04)) : 180,
      rationale: `Your communication skills from BPO are highly transferable to AI content review. ${profile.city} has growing demand for human-in-the-loop AI roles.`,
      weeks: [
        { week_range: "Week 1–2", course: COURSES[3], tasks: ["Learn AI/ML concepts", "Understand LLM outputs","Practice content classification"] },
        { week_range: "Week 3–5", course: COURSES[8], tasks: ["Study safety guidelines","AI ethics","Trust & Safety frameworks"] },
        { week_range: "Week 6–8", course: COURSES[10], tasks: ["Build review portfolio","Apply on Naukri/LinkedIn","Mock interviews"] },
      ]
    })
    plans.push({
      target_role: "Digital Marketing Executive",
      match_score: 71,
      total_weeks: 6,
      total_hours: 96,
      salary_uplift_pct: 28,
      hiring_count_in_city: 220,
      rationale: "Digital marketing is actively growing and your customer-facing BPO background is a strong foundation.",
      weeks: [
        { week_range: "Week 1–2", course: COURSES[6], tasks: ["Learn SEO fundamentals","Set up Google Analytics","Practice ad copywriting"] },
        { week_range: "Week 3–4", course: COURSES[10], tasks: ["Social media management","Content creation basics"] },
        { week_range: "Week 5–6", course: COURSES[6], tasks: ["Run sample campaigns","Build portfolio","Apply for roles"] },
      ]
    })
  } else if (profile.job_title.toLowerCase().includes("data entry") || profile.job_title.toLowerCase().includes("admin") || profile.job_title.toLowerCase().includes("clerk")) {
    plans.push({
      target_role: "Data Analyst",
      match_score: 82,
      total_weeks: 12,
      total_hours: 192,
      salary_uplift_pct: 68,
      hiring_count_in_city: 340,
      rationale: `Your data handling experience is the foundation for analytics. ${profile.city} has high demand for entry-level data analysts.`,
      weeks: [
        { week_range: "Week 1–4", course: COURSES[0], tasks: ["Python basics","Data structures","File handling"] },
        { week_range: "Week 5–8", course: COURSES[1], tasks: ["Pandas/NumPy","Data cleaning","Visualizations"] },
        { week_range: "Week 9–12", course: COURSES[11], tasks: ["SQL queries","Dashboards","Portfolio project"] },
      ]
    })
  } else if (profile.job_title.toLowerCase().includes("developer") || profile.job_title.toLowerCase().includes("engineer") || profile.job_title.toLowerCase().includes("programmer")) {
    plans.push({
      target_role: "ML Engineer",
      match_score: 88,
      total_weeks: 10,
      total_hours: 180,
      salary_uplift_pct: 52,
      hiring_count_in_city: 480,
      rationale: "Your programming background gives you a massive head-start in ML Engineering — one of India's fastest growing roles.",
      weeks: [
        { week_range: "Week 1–3", course: COURSES[2], tasks: ["ML algorithms","Scikit-learn","Model evaluation"] },
        { week_range: "Week 4–7", course: COURSES[4], tasks: ["Deep learning","TensorFlow/PyTorch","CNNs"] },
        { week_range: "Week 8–10", course: COURSES[5], tasks: ["MLOps basics","Cloud deployment","Portfolio build"] },
      ]
    })
  } else {
    plans.push({
      target_role: "Digital Operations Analyst",
      match_score: 74,
      total_weeks: 8,
      total_hours: 128,
      salary_uplift_pct: 35,
      hiring_count_in_city: 160,
      rationale: "Combining your domain knowledge with digital analytics skills will open new role categories in your city.",
      weeks: [
        { week_range: "Week 1–3", course: COURSES[3], tasks: ["AI & automation concepts","Digital workflow tools"] },
        { week_range: "Week 4–6", course: COURSES[1], tasks: ["Data analysis","Excel/Google Sheets advanced"] },
        { week_range: "Week 7–8", course: COURSES[6], tasks: ["Digital processes","Job applications","Interview prep"] },
      ]
    })
  }
  return plans
}

// ── AI Risk score calculator ──────────────────────────────────
export function calculateRiskScore(profile: WorkerProfile): {
  score: number
  level: "Low" | "Medium" | "High" | "Critical"
  factors: { label: string; value: number; weight: number }[]
  explanation: string
  city_trend: string
} {
  const cityData = CITIES.find(c => c.city === profile.city) ?? CITIES[0]
  const titleLower = profile.job_title.toLowerCase()

  // Base automation potential from job title
  let automation_base = 40
  if (titleLower.includes("bpo") || titleLower.includes("voice") || titleLower.includes("call")) automation_base = 88
  else if (titleLower.includes("data entry") || titleLower.includes("typist") || titleLower.includes("clerk")) automation_base = 85
  else if (titleLower.includes("tele") || titleLower.includes("sales executive")) automation_base = 76
  else if (titleLower.includes("manual test") || titleLower.includes("qa tester")) automation_base = 72
  else if (titleLower.includes("accountant") || titleLower.includes("bookkeep")) automation_base = 62
  else if (titleLower.includes("developer") || titleLower.includes("engineer") || titleLower.includes("programmer")) automation_base = 18
  else if (titleLower.includes("data analyst") || titleLower.includes("data scientist")) automation_base = 16
  else if (titleLower.includes("ml") || titleLower.includes("ai ") || titleLower.includes("machine learning")) automation_base = 9
  else if (titleLower.includes("security") || titleLower.includes("cyber")) automation_base = 11
  else if (titleLower.includes("manager") || titleLower.includes("director")) automation_base = 28
  else if (titleLower.includes("hr") || titleLower.includes("recruiter")) automation_base = 48

  // City modifier
  const city_modifier = cityData.tier === 3 ? 8 : cityData.tier === 2 ? 4 : 0

  // Experience modifier
  const exp_modifier = profile.experience <= 2 ? 8 : profile.experience <= 5 ? 2 : -6

  // AI mention scan in writeup
  const writeupLower = profile.writeup.toLowerCase()
  const ai_tools = ["chatgpt","gpt","copilot","claude","gemini","ai tool","automation","rpa","bot","llm"]
  const ai_mentions_in_writeup = ai_tools.filter(t => writeupLower.includes(t)).length
  const ai_writeup_modifier = ai_mentions_in_writeup > 2 ? -12 : ai_mentions_in_writeup > 0 ? -6 : 4

  const hiring_decline = cityData.growth_pct < 0 ? 14 : cityData.growth_pct < 5 ? 6 : -4
  const ai_mention_score = Math.min(100, automation_base + 12)

  const raw_score = Math.max(5, Math.min(98,
    automation_base + city_modifier + exp_modifier + ai_writeup_modifier + hiring_decline
  ))

  const level: "Low" | "Medium" | "High" | "Critical" =
    raw_score >= 75 ? "Critical" : raw_score >= 55 ? "High" : raw_score >= 35 ? "Medium" : "Low"

  const cityTrendStr = cityData.growth_pct > 0
    ? `${profile.city} job market grew +${cityData.growth_pct}% last month`
    : `${profile.city} job market declined ${Math.abs(cityData.growth_pct)}% last month`

  const explanation =
    raw_score >= 75
      ? `Your role "${profile.job_title}" in ${profile.city} shows a ${Math.abs(cityData.growth_pct)}% ${cityData.growth_pct < 0 ? "decline" : "slow growth"} in hiring. AI automation tools are increasingly mentioned in similar job postings — representing a ${Math.round(ai_mention_score)}% overlap with your current responsibilities. Roles with repetitive task patterns face high near-term displacement risk.`
      : raw_score >= 55
      ? `"${profile.job_title}" faces moderate AI disruption. While ${profile.city} still has active hiring, AI-assisted tools are replacing specific task components. Your experience level (${profile.experience} years) provides some buffer.`
      : raw_score >= 35
      ? `Your role has medium resilience. Some components of "${profile.job_title}" are automatable, but complex judgment and domain expertise keep risk manageable.`
      : `"${profile.job_title}" roles have strong AI resilience. You are likely building or working alongside AI systems, which significantly reduces displacement risk.`

  return {
    score: Math.round(raw_score),
    level,
    factors: [
      { label: "Automation Potential",   value: Math.round(automation_base),              weight: 0.35 },
      { label: "Hiring Trend (City)",    value: Math.max(0,Math.min(100,50+hiring_decline*3)), weight: 0.25 },
      { label: "AI Tool Mentions",       value: Math.round(ai_mention_score),              weight: 0.20 },
      { label: "Replacement Ratio",      value: Math.max(5,Math.round(automation_base*0.85)), weight: 0.20 },
    ],
    explanation,
    city_trend: cityTrendStr,
  }
}

// ── Displacement Early Warning ────────────────────────────────
export const DISPLACEMENT_WARNINGS = [
  { role: "BPO Voice Agent",     city: "Pune",      decline_30d: -34, severity: "critical", jobs_at_risk: 12400, trend: "accelerating" },
  { role: "Data Entry",          city: "Jaipur",    decline_30d: -41, severity: "critical", jobs_at_risk:  8900, trend: "accelerating" },
  { role: "Manual QA Tester",    city: "Bengaluru", decline_30d: -29, severity: "high",     jobs_at_risk:  6200, trend: "steady"       },
  { role: "Tele-Sales",          city: "Kolkata",   decline_30d: -38, severity: "critical", jobs_at_risk: 14100, trend: "accelerating" },
  { role: "Bank Clerk",          city: "Mumbai",    decline_30d: -19, severity: "high",     jobs_at_risk: 18400, trend: "steady"       },
  { role: "Content Moderator",   city: "Hyderabad", decline_30d: -22, severity: "high",     jobs_at_risk:  4800, trend: "new"          },
]

// ── Employer skill gap (for employer view) ────────────────────
export const EMPLOYER_SKILL_GAP = [
  { city: "Bengaluru", role: "ML Engineer",       supply: 840, demand: 4200, gap_pct: 80 },
  { city: "Bengaluru", role: "GenAI Developer",   supply: 240, demand: 3800, gap_pct: 94 },
  { city: "Hyderabad", role: "Cloud Architect",   supply: 420, demand: 2100, gap_pct: 80 },
  { city: "Pune",      role: "Data Engineer",     supply: 380, demand: 1900, gap_pct: 80 },
  { city: "Mumbai",    role: "FinTech Developer", supply: 520, demand: 2400, gap_pct: 78 },
  { city: "Delhi NCR", role: "Cybersecurity",     supply: 310, demand: 1600, gap_pct: 81 },
  { city: "Chennai",   role: "DevOps Engineer",   supply: 290, demand: 1400, gap_pct: 79 },
  { city: "Indore",    role: "Full-stack Dev",    supply: 180, demand:  780, gap_pct: 77 },
  { city: "Jaipur",    role: "Data Analyst",      supply: 240, demand:  960, gap_pct: 75 },
  { city: "Kochi",     role: "Product Manager",   supply: 140, demand:  680, gap_pct: 79 },
]

// ── Sector distribution for pie chart ────────────────────────
export const SECTOR_DISTRIBUTION = [
  { sector: "Information Technology", count: 148420, pct: 34.2, color: "#00d4ff" },
  { sector: "Finance & Banking",      count:  52840, pct: 12.1, color: "#f5a623" },
  { sector: "E-commerce & Retail",    count:  48320, pct: 11.1, color: "#00d68f" },
  { sector: "BPO / ITeS",            count:  42100, pct:  9.7, color: "#ff4757" },
  { sector: "Healthcare",             count:  38240, pct:  8.8, color: "#a78bfa" },
  { sector: "Manufacturing",          count:  34890, pct:  8.0, color: "#fb923c" },
  { sector: "Education & EdTech",     count:  28410, pct:  6.5, color: "#34d399" },
  { sector: "Others",                 count:  41000, pct:  9.6, color: "#64748b" },
]

// ── Top hiring companies ──────────────────────────────────────
export const TOP_COMPANIES = [
  { company: "TCS",            jobs: 4820, growth: 12, city: "Pan India" },
  { company: "Infosys",        jobs: 4210, growth:  8, city: "Pan India" },
  { company: "Wipro",          jobs: 3840, growth:  6, city: "Pan India" },
  { company: "HCLTech",        jobs: 3420, growth: 14, city: "Pan India" },
  { company: "Flipkart",       jobs: 2840, growth: 22, city: "Bengaluru" },
  { company: "Amazon India",   jobs: 2640, growth: 18, city: "Hyderabad" },
  { company: "Razorpay",       jobs: 1840, growth: 48, city: "Bengaluru" },
  { company: "Zomato",         jobs: 1620, growth: 34, city: "Delhi NCR" },
  { company: "Meesho",         jobs: 1480, growth: 56, city: "Bengaluru" },
  { company: "PhonePe",        jobs: 1320, growth: 42, city: "Bengaluru" },
]

// ── Static platform metadata (display copy only) ──────────────
// Live numeric metrics come from /api/dataset via useDataset().
export const PLATFORM_STATS = {
  workers_assessed: 12480,
  avg_risk_score:   54,
  last_updated:     "live",
}

// ─────────────────────────────────────────────────────────────
// CSV-derived metric types  (client-safe — no fs / papaparse)
// Actual parsing lives in lib/csv-loader.ts (server only — API route).
// Dashboard components receive values via /api/dataset → useDataset.
// ─────────────────────────────────────────────────────────────

// JobRecord type is defined in lib/csv-loader.ts (server-only).
// Import it directly from there in server-side code only.

// Dashboard stat values are computed at runtime via /api/dataset → useDataset.
// No static exports needed here — all numeric metrics come from the CSV loader.
