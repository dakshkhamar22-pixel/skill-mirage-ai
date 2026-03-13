'use client'
import { motion } from 'framer-motion'

interface AttendanceRecord {
  id: string
  studentName: string
  className: string
  date: string
  status: 'present' | 'absent'
}

interface AttendanceTableProps {
  records: AttendanceRecord[]
}

export default function AttendanceTable({ records }: AttendanceTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left text-gray-400 text-sm font-medium pb-3 pr-4">Student</th>
            <th className="text-left text-gray-400 text-sm font-medium pb-3 pr-4">Class</th>
            <th className="text-left text-gray-400 text-sm font-medium pb-3 pr-4">Date</th>
            <th className="text-left text-gray-400 text-sm font-medium pb-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, i) => (
            <motion.tr
              key={record.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="border-b border-white/5 hover:bg-white/5 transition-colors"
            >
              <td className="py-3 pr-4 text-white font-medium">{record.studentName}</td>
              <td className="py-3 pr-4 text-gray-400">{record.className}</td>
              <td className="py-3 pr-4 text-gray-400">{new Date(record.date).toLocaleDateString()}</td>
              <td className="py-3">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  record.status === 'present'
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {record.status}
                </span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
