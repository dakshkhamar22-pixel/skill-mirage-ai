"use client"

import { useState, useRef, useEffect } from "react"
import Nav from "@/components/nav"
import {
  MessageSquare, Send, User, Zap, Globe, Shield,
  RefreshCw, Briefcase, MapPin, Brain, BarChart2, ArrowRight,
} from "lucide-react"
import Link from "next/link"
import { CITIES } from "@/lib/data"
import { cn } from "@/lib/utils"

// ─── Types ─────────────────────────────────────────────────────
interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface Profile {
  job_title: string
  city: string
  experience: number
  writeup: string
}

// ─── Suggested prompts ─────────────────────────────────────────
const SUGGESTED = [
  { label: "Why is my risk score high?",                lang: "en", icon: Shield },
  { label: "What safer jobs exist for someone like me?", lang: "en", icon: Zap },
  { label: "Show reskilling paths under 3 months",      lang: "en", icon: RefreshCw },
  { label: "How many BPO jobs are in Indore right now?", lang: "en", icon: MapPin },
  { label: "मुझे क्या करना चाहिए?",                    lang: "hi", icon: Globe },
]

// ─── Message bubble ────────────────────────────────────────────
function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user"
  return (
    <div className={cn("flex items-end gap-3 message-in", isUser ? "flex-row-reverse" : "flex-row")}>
      <div className={cn(
        "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border",
        isUser ? "bg-primary/10 border-primary/30" : "bg-secondary border-border"
      )}>
        {isUser
          ? <User className="w-3.5 h-3.5 text-primary" />
          : <Zap className="w-3.5 h-3.5 text-amber-400" />
        }
      </div>
      <div className={cn(
        "max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
        isUser
          ? "bg-primary/15 border border-primary/25 text-foreground rounded-br-sm"
          : "bg-secondary border border-border text-foreground rounded-bl-sm"
      )}>
        <p className="whitespace-pre-wrap">{msg.content}</p>
        <p className="text-[10px] text-muted-foreground mt-1.5 text-right">
          {msg.timestamp.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </div>
  )
}

// ─── Typing indicator ──────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-end gap-3">
      <div className="w-7 h-7 rounded-full bg-secondary border border-border flex items-center justify-center">
        <Zap className="w-3.5 h-3.5 text-amber-400" />
      </div>
      <div className="bg-secondary border border-border rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-muted-foreground pulse-dot"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────
export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      role: "assistant",
      content: "Namaste! I am the Skills Mirage Intelligence Engine.\n\nI have access to live job market data from 25 Indian cities — including hiring trends, AI risk scores, and government reskilling courses.\n\nAsk me anything in English or Hindi:\n• Why is my job at risk?\n• What safer jobs exist for me?\n• How many BPO jobs are in Indore?\n• मुझे क्या करना चाहिए?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput]       = useState("")
  const [loading, setLoading]   = useState(false)
  const [profile, setProfile]   = useState<Profile>({ job_title: "", city: "Bengaluru", experience: 2, writeup: "" })
  const [showProfile, setShowProfile] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef  = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMsg])
    setInput("")
    setLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          profile: profile.job_title ? profile : null,
        }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.content,
        timestamp: new Date(),
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "The intelligence engine is temporarily unavailable. Please try again in a moment.",
        timestamp: new Date(),
      }])
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  return (
    <>
      <Nav />
      <main className="h-screen pt-14 bg-background grid-bg flex flex-col overflow-hidden">
        <div className="flex flex-1 max-w-6xl w-full mx-auto overflow-hidden">

          {/* ── Sidebar ──────────────────────────────────────────── */}
          <aside className="hidden lg:flex flex-col w-72 border-r border-border bg-card/50 p-4 gap-4 overflow-y-auto flex-shrink-0">

            {/* Branding */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">Skills Mirage AI</p>
                <p className="text-[10px] text-muted-foreground">Workforce Intelligence Engine</p>
              </div>
            </div>

            {/* Bilingual badge */}
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-primary/20 bg-primary/5">
              <Globe className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <div>
                <p className="text-[11px] font-semibold text-primary">Bilingual Support</p>
                <p className="text-[10px] text-muted-foreground">English · हिंदी (Hindi)</p>
              </div>
            </div>

            {/* Profile setter */}
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setShowProfile(v => !v)}
                className="flex items-center justify-between w-full text-xs font-semibold text-foreground px-2 py-1.5 rounded-lg hover:bg-secondary transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-primary" />
                  My Profile
                </span>
                <span className="text-[10px] text-muted-foreground font-normal">
                  {showProfile ? "Hide" : "Set for better answers"}
                </span>
              </button>

              {showProfile && (
                <div className="flex flex-col gap-2 p-3 rounded-xl bg-secondary/50 border border-border">
                  <input
                    value={profile.job_title}
                    onChange={e => setProfile(p => ({ ...p, job_title: e.target.value }))}
                    placeholder="Job Title (e.g. BPO Agent)"
                    className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-colors"
                  />
                  <select
                    value={profile.city}
                    onChange={e => setProfile(p => ({ ...p, city: e.target.value }))}
                    className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary/60 transition-colors"
                  >
                    {CITIES.map(c => (
                      <option key={c.city} value={c.city}>{c.city}</option>
                    ))}
                  </select>
                  <input
                    type="number" min={0} max={40}
                    value={profile.experience}
                    onChange={e => setProfile(p => ({ ...p, experience: parseInt(e.target.value) || 0 }))}
                    placeholder="Years of experience"
                    className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary/60 transition-colors"
                  />
                  <textarea
                    rows={3}
                    value={profile.writeup}
                    onChange={e => setProfile(p => ({ ...p, writeup: e.target.value }))}
                    placeholder="Brief description of your daily work…"
                    className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-colors resize-none"
                  />
                  {profile.job_title && (
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-medium">
                      <Shield className="w-3 h-3" />
                      Profile active — answers are personalised
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Suggested questions */}
            <div className="flex flex-col gap-1.5">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1">
                Suggested Questions
              </p>
              {SUGGESTED.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s.label)}
                  disabled={loading}
                  className="flex items-start gap-2 p-2.5 rounded-xl border border-border text-left hover:border-primary/30 hover:bg-primary/5 transition-all group disabled:opacity-40"
                >
                  <s.icon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
                  <span className="text-[11px] text-muted-foreground group-hover:text-foreground transition-colors leading-snug">
                    {s.label}
                    {s.lang === "hi" && (
                      <span className="ml-1 text-[9px] text-amber-400/70">(Hindi)</span>
                    )}
                  </span>
                </button>
              ))}
            </div>

            {/* Quick links */}
            <div className="flex flex-col gap-1.5 border-t border-border pt-3">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1">Quick Links</p>
              <Link
                href="/assess"
                className="flex items-center gap-2 p-2.5 rounded-xl border border-border text-[11px] text-muted-foreground hover:border-primary/30 hover:text-primary transition-all group"
              >
                <Shield className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
                Get Full Risk Assessment
                <ArrowRight className="w-3 h-3 ml-auto" />
              </Link>
              <Link
                href="/reskill"
                className="flex items-center gap-2 p-2.5 rounded-xl border border-border text-[11px] text-muted-foreground hover:border-primary/30 hover:text-primary transition-all group"
              >
                <Brain className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
                View Reskilling Paths
                <ArrowRight className="w-3 h-3 ml-auto" />
              </Link>
              <Link
                href="/market-intel"
                className="flex items-center gap-2 p-2.5 rounded-xl border border-border text-[11px] text-muted-foreground hover:border-primary/30 hover:text-primary transition-all group"
              >
                <BarChart2 className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
                Market Intelligence
                <ArrowRight className="w-3 h-3 ml-auto" />
              </Link>
            </div>

            {/* Data notice */}
            <div className="mt-auto p-3 rounded-xl border border-border bg-secondary/30">
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Answers grounded in{" "}
                <span className="text-primary font-semibold">434,718</span> indexed jobs across 25 Indian cities. Updated every hour.
              </p>
            </div>
          </aside>

          {/* ── Chat area ────────────────────────────────────────── */}
          <div className="flex flex-col flex-1 overflow-hidden">

            {/* Chat header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/60 backdrop-blur-sm flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center live-pulse">
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">Skills Mirage AI Advisor</p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
                    <span className="text-[10px] text-emerald-400 font-medium">Live · 434K+ jobs indexed</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {profile.job_title && (
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-primary/20 bg-primary/5">
                    <Briefcase className="w-3 h-3 text-primary" />
                    <span className="text-[10px] text-primary font-semibold">{profile.job_title}</span>
                    <MapPin className="w-3 h-3 text-primary ml-1" />
                    <span className="text-[10px] text-primary">{profile.city}</span>
                  </div>
                )}
                {/* Mobile: quick question select */}
                <div className="lg:hidden">
                  <select
                    className="bg-secondary border border-border rounded-lg px-2 py-1.5 text-[10px] text-muted-foreground focus:outline-none"
                    onChange={e => { if (e.target.value) { sendMessage(e.target.value); e.currentTarget.value = "" } }}
                    defaultValue=""
                  >
                    <option value="" disabled>Quick questions…</option>
                    {SUGGESTED.map((s, i) => (
                      <option key={i} value={s.label}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Messages list */}
            <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-4">
              {messages.map(msg => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              {loading && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>

            {/* Input bar */}
            <div className="border-t border-border bg-card/60 backdrop-blur-sm px-4 py-3 flex-shrink-0">
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about your risk, safer jobs, reskilling paths… (English or Hindi)"
                    disabled={loading}
                    className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-colors resize-none leading-relaxed disabled:opacity-50"
                    style={{ minHeight: 48, maxHeight: 120 }}
                  />
                </div>
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || loading}
                  className={cn(
                    "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all",
                    input.trim() && !loading
                      ? "bg-primary text-background hover:bg-primary/90 glow-electric"
                      : "bg-secondary border border-border text-muted-foreground cursor-not-allowed"
                  )}
                  aria-label="Send message"
                >
                  {loading
                    ? <RefreshCw className="w-4 h-4 animate-spin" />
                    : <Send className="w-4 h-4" />
                  }
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
                Enter to send · Shift+Enter for new line · Answers use live job market data
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
