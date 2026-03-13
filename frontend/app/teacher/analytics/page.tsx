'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import api from '@/lib/api'
import { Loader2 } from 'lucide-react'

interface AnalyticsData {
  trendData: Array<{ date: string; attendance: number }>
  classComparison: Array<{ className: string; rate: number }>
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/teacher/analytics')
      .then(res => setData(res.data))
      .catch(() => setData({
        trendData: [
          { date: 'Mon', attendance: 85 },
          { date: 'Tue', attendance: 92 },
          { date: 'Wed', attendance: 78 },
          { date: 'Thu', attendance: 88 },
          { date: 'Fri', attendance: 95 },
          { date: 'Sat', attendance: 70 },
          { date: 'Sun', attendance: 82 },
        ],
        classComparison: [
          { className: 'Math 101', rate: 87 },
          { className: 'Physics', rate: 75 },
          { className: 'CS 201', rate: 93 },
          { className: 'English', rate: 68 },
        ],
      }))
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
        <h1 className="text-3xl font-bold gradient-text mb-1">Analytics</h1>
        <p className="text-gray-400 mb-8">Attendance trends and insights</p>
      </motion.div>

      <div className="grid gap-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-6 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-6">7-Day Attendance Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
              />
              <Legend />
              <Line type="monotone" dataKey="attendance" stroke="#7C3AED" strokeWidth={3} dot={{ fill: '#7C3AED', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass p-6 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-6">Class Comparison</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data?.classComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="className" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
              />
              <Bar dataKey="rate" fill="#7C3AED" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  )
}
