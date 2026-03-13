'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Loader2 } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'

interface StudentClass {
  id: string
  name: string
  code: string
  totalSessions: number
  attended: number
  attendanceRate: number
}

export default function StudentClassesPage() {
  const [classes, setClasses] = useState<StudentClass[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [code, setCode] = useState('')
  const [joining, setJoining] = useState(false)

  const fetchClasses = () => {
    api.get('/api/student/classes')
      .then(res => setClasses(res.data))
      .catch(() => {
        toast.error('Failed to load classes')
        setClasses([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchClasses() }, [])

  const joinClass = async () => {
    if (!code.trim()) return
    setJoining(true)
    try {
      await api.post('/api/classes/join', { code })
      toast.success('Joined class successfully!')
      setShowModal(false)
      setCode('')
      fetchClasses()
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || 'Failed to join class')
    } finally {
      setJoining(false)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold gradient-text">My Classes</h1>
          <p className="text-gray-400 mt-1">Classes you&apos;re enrolled in</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Join Class
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass p-6 rounded-2xl"
            >
              <h3 className="text-white font-bold text-lg mb-1">{c.name}</h3>
              <p className="text-gray-500 text-sm font-mono mb-4">{c.code}</p>
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>{c.attended}/{c.totalSessions} sessions</span>
                <span className="font-bold text-purple-400">{c.attendanceRate}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${c.attendanceRate}%` }}
                  transition={{ duration: 1, delay: i * 0.1 + 0.3 }}
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                />
              </div>
            </motion.div>
          ))}
          {classes.length === 0 && (
            <div className="col-span-2 text-center py-20 text-gray-500">
              No classes yet. Join a class using a class code!
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center px-4"
            onClick={e => e.target === e.currentTarget && setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass p-8 rounded-3xl w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">Join a Class</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                placeholder="Enter class code (e.g. ABC123)"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 mb-4 font-mono"
                onKeyDown={e => e.key === 'Enter' && joinClass()}
              />
              <button onClick={joinClass} disabled={joining} className="btn-primary w-full flex items-center justify-center gap-2">
                {joining ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {joining ? 'Joining...' : 'Join Class'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
