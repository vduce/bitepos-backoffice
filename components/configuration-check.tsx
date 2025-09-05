"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { isSupabaseConfigured } from "@/lib/supabase"
import { SetupInstructions } from "./setup-instructions"

interface ConfigurationCheckProps {
  children: React.ReactNode
}

export function ConfigurationCheck({ children }: ConfigurationCheckProps) {
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null)

  useEffect(() => {
    // Check configuration on client side
    setIsConfigured(isSupabaseConfigured())
  }, [])

  // Show loading state while checking
  if (isConfigured === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Show setup instructions if not configured
  if (!isConfigured) {
    return <SetupInstructions />
  }

  // Render children if configured
  return <>{children}</>
}
