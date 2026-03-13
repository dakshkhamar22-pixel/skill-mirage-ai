'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, CheckCircle, TrendingUp } from 'lucide-react'
import StatCard from '@/components/StatCard'
import api from '@/lib/api'
import { useAuth } from '@/context/AuthContext'

interface StudentDashboard {
  classesJoined: number
  totalSessions: number
  attendancePercentage: number
  recentAttendance: Array<{
    id: string
    className: string
    date: string
    status: string
  }>
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState<StudentDashboard | null>(null)

  useEffect(() => {
    api.get('/api/student/dashboard')
      .then(res => setData(res.data))
      .catch(() => setData({ classesJoined: 0, totalSessions: 0, attendancePercentage: 0, recentAttendance: [] }))
  }, [])

  const stats = [
    { title: 'Classes Joined', value: data?.classesJoined ?? 0, icon: BookOpen, gradient: 'bg-gradient-to-br from-blue-600 to-cyan-600' },
    { title: 'Total Sessions', value: data?.totalSessions ?? 0, icon: CheckCircle, gradient: 'bg-gradient-to-br from-purple-600 to-violet-600' },
    { title: 'Attendance Rate', value: `${data?.attendancePercentage ?? 0}%`, icon: TrendingUp, gradient: 'bg-gradient-to-br from-green-600 to-teal-600' },
  ]

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white mb-1">Hello, <span className="gradient-text">{user?.name}</span> 👋</h1>
        <p className="text-gray-400 mb-8">Your attendance overview</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {stats.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass p-6 rounded-2xl">
        <h2 className="text-xl font-bold text-white mb-4">Recent Attendance</h2>
        {(data?.recentAttendance ?? []).length === 0 ? (
          <p className="text-gray-500 text-center py-8">No recent attendance records</p>
        ) : (
          <div className="space-y-3">
            {data?.recentAttendance.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center justify-between p-4 bg-white/5 rounded-xl"
              >
                <div>
                  <p className="text-white font-medium">{r.className}</p>
                  <p className="text-gray-400 text-sm">{new Date(r.date).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  r.status === 'present' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {r.status}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
