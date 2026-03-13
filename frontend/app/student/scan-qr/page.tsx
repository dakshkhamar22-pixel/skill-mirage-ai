'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Scan, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import api from '@/lib/api'

type ScanState = 'idle' | 'loading' | 'success' | 'error'

export default function ScanQRPage() {
  const [sessionId, setSessionId] = useState('')
  const [state, setState] = useState<ScanState>('idle')
  const [message, setMessage] = useState('')
  const [className, setClassName] = useState('')
  const [timestamp, setTimestamp] = useState('')

  const markAttendance = async () => {
    if (!sessionId.trim()) return
    setState('loading')
    try {
      const res = await api.post('/api/attendance/mark', { sessionId })
      setState('success')
      setClassName(res.data.className || 'Unknown Class')
      setTimestamp(res.data.timestamp || new Date().toISOString())
      setMessage(res.data.message || 'Attendance marked successfully!')
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string }; status?: number } }
      setState('error')
      const msg = error.response?.data?.message || 'Failed to mark attendance'
      setMessage(msg)
    }
  }

  const reset = () => {
    setState('idle')
    setSessionId('')
    setMessage('')
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="w-full max-w-lg">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-1">Scan QR Code</h1>
          <p className="text-gray-400">Enter the session ID to mark your attendance</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {state === 'success' ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="glass p-10 rounded-3xl text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/50 flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle className="w-12 h-12 text-green-400" />
              </motion.div>
              <h2 className="text-2xl font-bold text-green-400 mb-2">Attendance Marked!</h2>
              <p className="text-white font-semibold mb-1">{className}</p>
              <p className="text-gray-400 text-sm mb-6">{new Date(timestamp).toLocaleString()}</p>
              <button onClick={reset} className="btn-primary">
                Mark Another
              </button>
            </motion.div>
          ) : state === 'error' ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="glass p-10 rounded-3xl text-center"
            >
              <div className="w-24 h-24 rounded-full bg-red-500/20 border-2 border-red-500/50 flex items-center justify-center mx-auto mb-6">
                <XCircle className="w-12 h-12 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-red-400 mb-2">Failed</h2>
              <p className="text-gray-400 mb-6">{message}</p>
              <button onClick={reset} className="btn-secondary">
                Try Again
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass p-8 rounded-3xl"
            >
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                  <Scan className="w-10 h-10 text-white" />
                </div>
              </div>
              <div className="mb-4">
                <label className="text-gray-400 text-sm font-medium mb-2 block">Session ID</label>
                <input
                  type="text"
                  value={sessionId}
                  onChange={e => setSessionId(e.target.value)}
                  placeholder="Enter QR session ID..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 font-mono text-center"
                  onKeyDown={e => e.key === 'Enter' && markAttendance()}
                />
              </div>
              <button
                onClick={markAttendance}
                disabled={!sessionId.trim() || state === 'loading'}
                className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-lg"
              >
                {state === 'loading' ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Marking...</>
                ) : (
                  <><Scan className="w-5 h-5" /> Mark Attendance</>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
