"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { designSystem, generateCSSVariables } from "@/lib/design-system"

interface ThemeContextType {
  theme: typeof designSystem
  updateTheme: (updates: Partial<typeof designSystem>) => void
  resetTheme: () => void
  isDarkMode: boolean
  toggleDarkMode: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState(designSystem)
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Apply CSS variables to document
  useEffect(() => {
    const cssVars = generateCSSVariables()
    const root = document.documentElement

    Object.entries(cssVars).forEach(([property, value]) => {
      root.style.setProperty(property, value)
    })

    // Apply brand font
    root.style.setProperty("--font-family-primary", theme.typography.fontFamily.primary)
  }, [theme])

  const updateTheme = (updates: Partial<typeof designSystem>) => {
    setTheme((prev) => ({
      ...prev,
      ...updates,
    }))
  }

  const resetTheme = () => {
    setTheme(designSystem)
  }

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev)
    // Here you would implement dark mode color switching
  }

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, resetTheme, isDarkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
