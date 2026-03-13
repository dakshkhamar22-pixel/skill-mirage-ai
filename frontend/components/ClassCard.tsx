'use client'
import { motion } from 'framer-motion'
import { Copy, Trash2, Users, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

interface ClassCardProps {
  id: string
  className: string
  code: string
  studentCount: number
  attendanceRate: number
  onDelete?: (id: string) => void
}

export default function ClassCard({ id, className, code, studentCount, attendanceRate, onDelete }: ClassCardProps) {
  const copyCode = () => {
    navigator.clipboard.writeText(code)
    toast.success('Class code copied!')
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      className="glass p-6 rounded-2xl"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-white font-bold text-lg">{className}</h3>
        {onDelete && (
          <button onClick={() => onDelete(id)} className="text-gray-500 hover:text-red-400 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-gray-400 text-sm font-mono bg-white/5 px-2 py-1 rounded">{code}</span>
        <button onClick={copyCode} className="text-gray-400 hover:text-purple-400 transition-colors">
          <Copy className="w-4 h-4" />
        </button>
      </div>
      <div className="flex gap-4">
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Users className="w-4 h-4" />
          <span>{studentCount} students</span>
        </div>
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <TrendingUp className="w-4 h-4" />
          <span>{attendanceRate}% attendance</span>
        </div>
      </div>
      <div className="mt-4">
        <div className="h-1.5 bg-white/10 rounded-full">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all"
            style={{ width: `${attendanceRate}%` }}
          />
        </div>
      </div>
    </motion.div>
  )
}
