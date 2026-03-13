'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, BookOpen, TrendingUp, Activity } from 'lucide-react'
import StatCard from '@/components/StatCard'
import AttendanceTable from '@/components/AttendanceTable'
import api from '@/lib/api'
import { useAuth } from '@/context/AuthContext'

interface DashboardData {
  totalStudents: number
  totalClasses: number
  averageAttendance: number
  activeSessions: number
  recentAttendance: Array<{
    id: string
    studentName: string
    className: string
    date: string
    status: 'present' | 'absent'
  }>
}

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/teacher/dashboard')
      .then(res => setData(res.data))
      .catch(() => setData({
        totalStudents: 0,
        totalClasses: 0,
        averageAttendance: 0,
        activeSessions: 0,
        recentAttendance: [],
      }))
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { title: 'Total Students', value: data?.totalStudents ?? 0, icon: Users, gradient: 'bg-gradient-to-br from-purple-600 to-violet-600' },
    { title: 'Total Classes', value: data?.totalClasses ?? 0, icon: BookOpen, gradient: 'bg-gradient-to-br from-blue-600 to-cyan-600' },
    { title: 'Avg Attendance', value: `${data?.averageAttendance ?? 0}%`, icon: TrendingUp, gradient: 'bg-gradient-to-br from-green-600 to-teal-600' },
    { title: 'Active Sessions', value: data?.activeSessions ?? 0, icon: Activity, gradient: 'bg-gradient-to-br from-pink-600 to-rose-600' },
  ]

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white mb-1">Welcome back, <span className="gradient-text">{user?.name}</span></h1>
        <p className="text-gray-400 mb-8">Here&apos;s your attendance overview</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      {loading ? (
        <div className="glass p-8 rounded-2xl flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass p-6 rounded-2xl"
        >
          <h2 className="text-xl font-bold text-white mb-4">Recent Attendance</h2>
          <AttendanceTable records={data?.recentAttendance ?? []} />
        </motion.div>
      )}
    </div>
  )
}
