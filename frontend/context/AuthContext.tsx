'use client'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getToken, setToken, removeToken, getUser, setUser, removeUser } from '@/lib/auth'
import toast from 'react-hot-toast'

interface User {
  id: string
  name: string
  email: string
  role: 'teacher' | 'student'
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string, role: string) => Promise<void>
  register: (name: string, email: string, password: string, role: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const stored = getUser()
    if (stored) {
      setUserState(stored)
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string, role: string) => {
    const res = await api.post('/api/auth/login', { email, password, role })
    const { token, user: userData } = res.data
    setToken(token)
    setUser(userData)
    setUserState(userData)
    toast.success(`Welcome back, ${userData.name}!`)
    router.push(userData.role === 'teacher' ? '/teacher' : '/student')
  }

  const register = async (name: string, email: string, password: string, role: string) => {
    const res = await api.post('/api/auth/register', { name, email, password, role })
    const { token, user: userData } = res.data
    setToken(token)
    setUser(userData)
    setUserState(userData)
    toast.success('Account created successfully!')
    router.push(userData.role === 'teacher' ? '/teacher' : '/student')
  }

  const logout = () => {
    removeToken()
    removeUser()
    setUserState(null)
    router.push('/auth/login')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
