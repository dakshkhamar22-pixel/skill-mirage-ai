'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

interface QRDisplayProps {
  qrImage: string
  sessionId: string
  duration?: number
  onExpire?: () => void
}

export default function QRDisplay({ qrImage, sessionId, duration = 30, onExpire }: QRDisplayProps) {
  const [timeLeft, setTimeLeft] = useState(duration)
  const [expired, setExpired] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const circumference = 2 * Math.PI * 54
  const strokeDashoffset = circumference - (timeLeft / duration) * circumference

  useEffect(() => {
    setTimeLeft(duration)
    setExpired(false)
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current)
          setExpired(true)
          onExpire?.()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [qrImage, duration, onExpire])

  return (
    <AnimatePresence>
      {!expired ? (
        <motion.div
          key="qr"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="relative">
            <svg className="absolute -inset-6 w-[calc(100%+48px)] h-[calc(100%+48px)]" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="50%" cy="50%" r="54" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
              <circle
                cx="50%"
                cy="50%"
                r="54"
                fill="none"
                stroke="url(#grad)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>
              </defs>
            </svg>
            <Image
              src={qrImage}
              alt="QR Code"
              width={192}
              height={192}
              className="rounded-xl border-4 border-white/20"
              unoptimized
            />
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-sm">Scan this QR Code</p>
            <p className="text-white font-mono text-xs mt-1 bg-white/10 px-3 py-1 rounded-lg">{sessionId}</p>
            <div className={`mt-2 text-2xl font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-purple-400'}`}>
              {timeLeft}s
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="expired"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4 py-8"
        >
          <div className="w-24 h-24 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center">
            <span className="text-4xl">⏰</span>
          </div>
          <p className="text-red-400 text-xl font-bold">QR Expired</p>
          <p className="text-gray-400 text-sm">Generate a new QR code for attendance</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
