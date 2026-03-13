// Skills Mirage Root Layout — DO NOT DUPLICATE
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from '@/app/providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: "Skills Mirage — India's Open Workforce Intelligence System",
  description: "Real-time AI job risk analysis, skill gap intelligence, and personalised reskilling paths for India's 500M+ workforce.",
}

export const viewport: Viewport = {
  themeColor: '#F3F0FF',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-background text-foreground">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
