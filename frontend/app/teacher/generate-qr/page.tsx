'use client'
import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { QrCode, RefreshCw, Users, Loader2 } from 'lucide-react'
import QRDisplay from '@/components/QRDisplay'
import api from '@/lib/api'
import { getSocket } from '@/lib/socket'
import toast from 'react-hot-toast'

interface ClassData {
  id: string
  name: string
}

interface AttendanceEntry {
  studentId: string
  studentName: string
  timestamp: string
}

export default function GenerateQRPage() {
  const [classes, setClasses] = useState<ClassData[]>([])
  const [selectedClass, setSelectedClass] = useState('')
  const [generating, setGenerating] = useState(false)
  const [qrImage, setQrImage] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [expired, setExpired] = useState(false)
  const [attendance, setAttendance] = useState<AttendanceEntry[]>([])

  useEffect(() => {
    api.get('/api/classes').then(res => setClasses(res.data)).catch(() => {
      toast.error('Failed to load classes')
    })
  }, [])

  useEffect(() => {
    if (!sessionId) return
    const socket = getSocket()
    socket.on('attendance_marked', (data: AttendanceEntry) => {
      setAttendance(prev => {
        if (prev.some(a => a.studentId === data.studentId)) return prev
        return [data, ...prev]
      })
      toast.success(`${data.studentName} marked present!`)
    })
    return () => { socket.off('attendance_marked') }
  }, [sessionId])

  const generateQR = async () => {
    if (!selectedClass) { toast.error('Please select a class'); return }
    setGenerating(true)
    setExpired(false)
    setAttendance([])
    try {
      const res = await api.post('/api/qr/generate', { classId: selectedClass })
      setQrImage(res.data.qrImage)
      setSessionId(res.data.sessionId)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || 'Failed to generate QR')
    } finally {
      setGenerating(false)
    }
  }

  const handleExpire = useCallback(() => {
    setExpired(true)
    setQrImage(null)
  }, [])

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold gradient-text mb-1">Generate QR Code</h1>
        <p className="text-gray-400 mb-8">Create a QR code for student attendance</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass p-8 rounded-2xl">
          <div className="mb-6">
            <label className="text-gray-400 text-sm font-medium mb-2 block">Select Class</label>
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
            >
              <option value="" className="bg-gray-900">Choose a class...</option>
              {classes.map(c => (
                <option key={c.id} value={c.id} className="bg-gray-900">{c.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={generateQR}
            disabled={generating || !selectedClass}
            className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-lg"
          >
            {generating ? <Loader2 className="w-6 h-6 animate-spin" /> : <QrCode className="w-6 h-6" />}
            {generating ? 'Generating...' : 'Generate QR Code'}
          </button>

          <div className="mt-8 flex flex-col items-center min-h-[280px] justify-center">
            <AnimatePresence mode="wait">
              {qrImage && sessionId && !expired ? (
                <QRDisplay
                  key={sessionId}
                  qrImage={qrImage}
                  sessionId={sessionId}
                  duration={30}
                  onExpire={handleExpire}
                />
              ) : expired ? (
                <motion.div
                  key="expired-state"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <div className="w-20 h-20 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center mx-auto mb-4">
                    <RefreshCw className="w-8 h-8 text-red-400" />
                  </div>
                  <p className="text-red-400 font-bold text-lg mb-2">QR Code Expired</p>
                  <p className="text-gray-500 text-sm mb-4">Generate a new QR to continue taking attendance</p>
                  <button onClick={generateQR} disabled={generating} className="btn-primary flex items-center gap-2 mx-auto">
                    <RefreshCw className="w-4 h-4" /> Generate New QR
                  </button>
                </motion.div>
              ) : (
                <motion.div key="idle" className="text-center text-gray-600">
                  <QrCode className="w-16 h-16 mx-auto mb-3 opacity-30" />
                  <p>Select a class and generate QR</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Users className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-bold text-white">Live Attendance</h2>
            <span className="ml-auto bg-purple-600/30 text-purple-300 text-xs px-2 py-1 rounded-full">
              {attendance.length} marked
            </span>
          </div>

          {attendance.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Waiting for students to scan...</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              <AnimatePresence>
                {attendance.map((entry) => (
                  <motion.div
                    key={entry.studentId}
                    initial={{ opacity: 0, x: 20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-green-500/30 flex items-center justify-center text-green-400 font-bold text-sm">
                      {entry.studentName[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{entry.studentName}</p>
                      <p className="text-gray-500 text-xs">{new Date(entry.timestamp).toLocaleTimeString()}</p>
                    </div>
                    <span className="text-green-400 text-xs font-medium">✓ Present</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
