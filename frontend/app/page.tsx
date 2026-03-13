'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { QrCode, Clock, Zap, Shield, BarChart3, FileDown } from 'lucide-react'

const ThreeBackground = dynamic(() => import('@/components/ThreeBackground'), { ssr: false })

const features = [
  { icon: QrCode, title: 'Instant QR Scan', desc: 'Students scan QR code to mark attendance instantly' },
  { icon: Clock, title: 'Auto-Expiry QR', desc: 'QR codes expire in 30 seconds for security' },
  { icon: Zap, title: 'Real-time Updates', desc: 'See attendance marked live via WebSockets' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Separate teacher and student portals' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Visualize attendance trends with charts' },
  { icon: FileDown, title: 'Export Reports', desc: 'Download attendance data as CSV/PDF' },
]

const stats = [
  { value: '10,000+', label: 'Students' },
  { value: '500+', label: 'Teachers' },
  { value: '1M+', label: 'QR Scans' },
  { value: '99.9%', label: 'Uptime' },
]

function CountdownTimer() {
  const [count, setCount] = useState(30)
  useEffect(() => {
    const t = setInterval(() => setCount(c => c <= 1 ? 30 : c - 1), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className={`font-mono font-bold ${count <= 10 ? 'text-red-400' : 'text-purple-400'}`}>
      {count}s
    </span>
  )
}

function FeaturesSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  return (
    <section id="features" ref={ref} className="py-20 px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-4xl font-bold text-center gradient-text mb-12"
        >
          Everything You Need
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.03, y: -4 }}
                className="glass p-6 rounded-2xl"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm">{f.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0f] overflow-x-hidden">
      <ThreeBackground />

      {/* Hero */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-4 block">
                AI-Powered Attendance
              </span>
              <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight mb-6">
                <span className="gradient-text">Smart QR</span>
                <br />
                <span className="text-white">Attendance</span>
                <br />
                <span className="text-gray-400">System</span>
              </h1>
              <p className="text-gray-400 text-xl mb-8 leading-relaxed">
                Mark attendance instantly with QR codes. Auto-expiry security, real-time updates, and powerful analytics.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex gap-4 flex-wrap"
            >
              <Link href="/auth/signup" className="btn-primary">
                Get Started Free
              </Link>
              <a href="#features" className="btn-secondary">
                See Demo
              </a>
            </motion.div>
          </div>

          {/* Floating QR Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="flex justify-center"
          >
            <div className="glass p-8 rounded-3xl text-center max-w-sm w-full">
              <p className="text-gray-400 text-sm mb-4">Live QR Preview</p>
              <div className="w-40 h-40 mx-auto bg-white rounded-xl p-3 mb-4">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <rect x="0" y="0" width="30" height="30" fill="#1a1a2e" />
                  <rect x="5" y="5" width="20" height="20" fill="white" />
                  <rect x="10" y="10" width="10" height="10" fill="#7C3AED" />
                  <rect x="70" y="0" width="30" height="30" fill="#1a1a2e" />
                  <rect x="75" y="5" width="20" height="20" fill="white" />
                  <rect x="80" y="10" width="10" height="10" fill="#7C3AED" />
                  <rect x="0" y="70" width="30" height="30" fill="#1a1a2e" />
                  <rect x="5" y="75" width="20" height="20" fill="white" />
                  <rect x="10" y="80" width="10" height="10" fill="#7C3AED" />
                  <rect x="35" y="5" width="5" height="5" fill="#1a1a2e" />
                  <rect x="45" y="5" width="5" height="5" fill="#1a1a2e" />
                  <rect x="55" y="5" width="5" height="5" fill="#1a1a2e" />
                  <rect x="35" y="15" width="5" height="5" fill="#1a1a2e" />
                  <rect x="45" y="25" width="5" height="5" fill="#1a1a2e" />
                  <rect x="55" y="35" width="5" height="5" fill="#1a1a2e" />
                  <rect x="35" y="35" width="5" height="5" fill="#1a1a2e" />
                  <rect x="40" y="40" width="5" height="5" fill="#1a1a2e" />
                  <rect x="50" y="45" width="5" height="5" fill="#1a1a2e" />
                  <rect x="60" y="50" width="5" height="5" fill="#1a1a2e" />
                  <rect x="35" y="55" width="5" height="5" fill="#1a1a2e" />
                  <rect x="45" y="65" width="5" height="5" fill="#1a1a2e" />
                  <rect x="55" y="75" width="5" height="5" fill="#1a1a2e" />
                  <rect x="65" y="55" width="5" height="5" fill="#1a1a2e" />
                  <rect x="75" y="45" width="5" height="5" fill="#1a1a2e" />
                  <rect x="85" y="35" width="5" height="5" fill="#1a1a2e" />
                  <rect x="75" y="65" width="5" height="5" fill="#1a1a2e" />
                  <rect x="85" y="75" width="5" height="5" fill="#1a1a2e" />
                  <rect x="65" y="85" width="5" height="5" fill="#1a1a2e" />
                </svg>
              </div>
              <p className="text-gray-400 text-sm">QR expires in: <CountdownTimer /></p>
              <div className="mt-4 flex gap-2">
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    animate={{ width: ['100%', '0%'] }}
                    transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <FeaturesSection />

      {/* How It Works */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center gradient-text mb-16">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: '01', title: 'Teacher Generates QR', desc: 'Teacher selects a class and generates a QR code session' },
              { num: '02', title: 'Students Scan QR', desc: 'Students scan the QR code with their phone or enter the session ID' },
              { num: '03', title: 'Recorded Instantly', desc: 'Attendance is recorded in real-time and visible to the teacher' },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="text-center"
              >
                <div className="text-6xl font-extrabold gradient-text opacity-30 mb-4">{step.num}</div>
                <h3 className="text-white font-bold text-xl mb-2">{step.title}</h3>
                <p className="text-gray-400">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass p-6 rounded-2xl text-center"
            >
              <div className="text-3xl font-extrabold gradient-text">{stat.value}</div>
              <div className="text-gray-400 text-sm mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-20 px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <h2 className="text-4xl font-bold text-white mb-4">Ready to get started?</h2>
          <p className="text-gray-400 mb-8">Join thousands of educators using Smart QR Attendance</p>
          <Link href="/auth/signup" className="btn-primary text-lg px-10 py-4">
            Sign Up Free
          </Link>
        </motion.div>
      </section>
    </main>
  )
}
