'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import api from '@/lib/api'

interface AttendanceByClass {
  classId: string
  className: string
  total: number
  present: number
  percentage: number
}

interface AttendanceRecord {
  id: string
  className: string
  date: string
  status: 'present' | 'absent'
}

export default function StudentAttendancePage() {
  const [byClass, setByClass] = useState<AttendanceByClass[]>([])
  const [history, setHistory] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/student/attendance')
      .then(res => {
        setByClass(res.data.byClass || [])
        setHistory(res.data.history || [])
      })
      .catch(() => {
        setByClass([])
        setHistory([])
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    )
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold gradient-text mb-1">My Attendance</h1>
        <p className="text-gray-400 mb-8">Your attendance history and stats</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {byClass.map((c, i) => (
          <motion.div
            key={c.classId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-5 rounded-2xl"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-white font-semibold">{c.className}</h3>
              <span className="gradient-text font-bold">{c.percentage}%</span>
            </div>
            <p className="text-gray-400 text-sm mb-3">{c.present}/{c.total} sessions attended</p>
            <div className="h-2 bg-white/10 rounded-full">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${c.percentage}%` }}
                transition={{ duration: 1, delay: i * 0.1 + 0.3 }}
                className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
              />
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass p-6 rounded-2xl">
        <h2 className="text-xl font-bold text-white mb-6">Attendance History</h2>
        <div className="space-y-2">
          {history.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No attendance records yet</p>
          ) : (
            history.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between py-3 px-4 bg-white/5 rounded-xl hover:bg-white/8 transition-colors"
              >
                <div>
                  <p className="text-white font-medium">{r.className}</p>
                  <p className="text-gray-400 text-sm">{new Date(r.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  r.status === 'present' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {r.status}
                </span>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  )
}
