'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Loader2 } from 'lucide-react'
import ClassCard from '@/components/ClassCard'
import api from '@/lib/api'
import toast from 'react-hot-toast'

interface ClassData {
  id: string
  name: string
  code: string
  studentCount: number
  attendanceRate: number
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassData[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [className, setClassName] = useState('')
  const [creating, setCreating] = useState(false)

  const fetchClasses = () => {
    api.get('/api/classes')
      .then(res => setClasses(res.data))
      .catch(() => setClasses([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchClasses() }, [])

  const createClass = async () => {
    if (!className.trim()) return
    setCreating(true)
    try {
      await api.post('/api/classes', { name: className })
      toast.success('Class created!')
      setShowModal(false)
      setClassName('')
      fetchClasses()
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || 'Failed to create class')
    } finally {
      setCreating(false)
    }
  }

  const deleteClass = async (id: string) => {
    try {
      await api.delete(`/api/classes/${id}`)
      toast.success('Class deleted')
      setClasses(prev => prev.filter(c => c.id !== id))
    } catch {
      toast.error('Failed to delete class')
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold gradient-text">My Classes</h1>
          <p className="text-gray-400 mt-1">Manage your classes</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Create Class
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <ClassCard id={c.id} className={c.name} code={c.code} studentCount={c.studentCount} attendanceRate={c.attendanceRate} onDelete={deleteClass} />
            </motion.div>
          ))}
          {classes.length === 0 && (
            <div className="col-span-3 text-center py-20 text-gray-500">
              No classes yet. Create your first class!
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
                <h2 className="text-xl font-bold text-white">Create New Class</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={className}
                onChange={e => setClassName(e.target.value)}
                placeholder="Class name (e.g. Math 101)"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 mb-4"
                onKeyDown={e => e.key === 'Enter' && createClass()}
              />
              <button onClick={createClass} disabled={creating} className="btn-primary w-full flex items-center justify-center gap-2">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {creating ? 'Creating...' : 'Create Class'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
