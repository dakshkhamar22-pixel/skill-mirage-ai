'use client'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import {
  LayoutDashboard, BookOpen, QrCode, BarChart3, Users, LogOut, Scan, Calendar, LucideIcon
} from 'lucide-react'

interface SidebarLink {
  href: string
  label: string
  icon: LucideIcon
}

const teacherLinks: SidebarLink[] = [
  { href: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/teacher/classes', label: 'My Classes', icon: BookOpen },
  { href: '/teacher/generate-qr', label: 'Generate QR', icon: QrCode },
  { href: '/teacher/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/teacher/students', label: 'Students', icon: Users },
]

const studentLinks: SidebarLink[] = [
  { href: '/student', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/student/classes', label: 'My Classes', icon: BookOpen },
  { href: '/student/scan-qr', label: 'Scan QR', icon: Scan },
  { href: '/student/attendance', label: 'My Attendance', icon: Calendar },
]

interface SidebarProps {
  role: 'teacher' | 'student'
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const { logout, user } = useAuth()
  const links = role === 'teacher' ? teacherLinks : studentLinks

  return (
    <div className="fixed left-0 top-0 h-full w-64 glass-dark border-r border-white/10 z-50 flex flex-col">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-xl font-bold gradient-text">QR Attendance</h1>
        <p className="text-gray-400 text-sm mt-1">{user?.name}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full ${role === 'teacher' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
          {role}
        </span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href
          return (
            <Link key={link.href} href={link.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-purple-600/40 text-white border border-purple-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{link.label}</span>
              </motion.div>
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 w-full transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  )
}
