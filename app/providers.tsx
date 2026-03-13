"use client"

import { CareerProvider } from "@/lib/career-context"

export function Providers({ children }: { children: React.ReactNode }) {
  return <CareerProvider>{children}</CareerProvider>
}
