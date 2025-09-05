// Kaffen-inspired Design System Configuration
// Elegant dark theme with sophisticated typography and minimalist design

export const designSystem = {
  // Brand Identity
  brand: {
    name: "Restaurant",
    tagline: "Fine Dining Experience",
    logo: {
      primary: "/logo-primary.svg",
      secondary: "/logo-secondary.svg",
      icon: "/logo-icon.svg",
    },
  },

  // Color Palette - Elegant Dark Theme inspired by Kaffen
  colors: {
    primary: {
      50: "#F8F6F0",
      100: "#F0EBD8",
      200: "#E1D7B1",
      300: "#D2C38A",
      400: "#C3AF63",
      500: "#B49B3C", // Primary gold/bronze color
      600: "#9A8533",
      700: "#806F2A",
      800: "#665921",
      900: "#4C4318",
    },
    secondary: {
      50: "#F5F5F5",
      100: "#EBEBEB",
      200: "#D6D6D6",
      300: "#C2C2C2",
      400: "#ADADAD",
      500: "#999999", // Secondary gray
      600: "#808080",
      700: "#666666",
      800: "#4D4D4D",
      900: "#333333",
    },
    dark: {
      50: "#F7F7F7",
      100: "#E3E3E3",
      200: "#C8C8C8",
      300: "#A4A4A4",
      400: "#818181",
      500: "#666666",
      600: "#515151",
      700: "#434343",
      800: "#383838",
      900: "#000000", // Pure black for backgrounds
      950: "#0A0A0A",
    },
    neutral: {
      50: "#FAFAFA",
      100: "#F5F5F5",
      200: "#E5E5E5",
      300: "#D4D4D4",
      400: "#A3A3A3",
      500: "#737373",
      600: "#525252",
      700: "#404040",
      800: "#262626",
      900: "#171717",
    },
    success: {
      50: "#F0FDF4",
      100: "#DCFCE7",
      500: "#22C55E",
      600: "#16A34A",
      700: "#15803D",
    },
    warning: {
      50: "#FFFBEB",
      100: "#FEF3C7",
      500: "#F59E0B",
      600: "#D97706",
      700: "#B45309",
    },
    error: {
      50: "#FEF2F2",
      100: "#FEE2E2",
      500: "#EF4444",
      600: "#DC2626",
      700: "#B91C1C",
    },
    info: {
      50: "#EFF6FF",
      100: "#DBEAFE",
      500: "#3B82F6",
      600: "#2563EB",
      700: "#1D4ED8",
    },
  },

  // Typography System - Elegant and Modern
  typography: {
    fontFamily: {
      primary: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      secondary: "Playfair Display, Georgia, serif", // Elegant serif for headings
      mono: "JetBrains Mono, Consolas, monospace",
    },
    fontSize: {
      xs: "0.75rem", // 12px
      sm: "0.875rem", // 14px
      base: "1rem", // 16px
      lg: "1.125rem", // 18px
      xl: "1.25rem", // 20px
      "2xl": "1.5rem", // 24px
      "3xl": "1.875rem", // 30px
      "4xl": "2.25rem", // 36px
      "5xl": "3rem", // 48px
      "6xl": "3.75rem", // 60px
      "7xl": "4.5rem", // 72px
    },
    fontWeight: {
      light: "300",
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
      extrabold: "800",
    },
    lineHeight: {
      tight: "1.25",
      normal: "1.5",
      relaxed: "1.75",
    },
  },

  // Spacing System (8px grid)
  spacing: {
    xs: "0.25rem", // 4px
    sm: "0.5rem", // 8px
    md: "1rem", // 16px
    lg: "1.5rem", // 24px
    xl: "2rem", // 32px
    "2xl": "3rem", // 48px
    "3xl": "4rem", // 64px
    "4xl": "6rem", // 96px
    "5xl": "8rem", // 128px
    "6xl": "12rem", // 192px
  },

  // Border Radius - More subtle
  borderRadius: {
    none: "0",
    sm: "0.125rem", // 2px
    md: "0.25rem", // 4px - Primary radius
    lg: "0.5rem", // 8px
    xl: "0.75rem", // 12px
    "2xl": "1rem", // 16px
    full: "9999px",
  },

  // Shadows - Subtle and elegant
  shadows: {
    none: "none",
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    "2xl": "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    dark: "0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.1)",
  },

  // Component Specific Styles
  components: {
    sidebar: {
      width: "280px",
      mobileWidth: "320px",
      backgroundColor: "#000000",
      borderColor: "#262626",
    },
    header: {
      height: "80px",
      backgroundColor: "transparent",
      borderColor: "rgba(255, 255, 255, 0.1)",
    },
    card: {
      backgroundColor: "#0A0A0A",
      borderColor: "#262626",
      borderRadius: "4px",
      padding: "32px",
    },
    button: {
      borderRadius: "2px",
      fontWeight: "500",
      transition: "all 0.3s ease",
    },
    input: {
      borderRadius: "2px",
      borderColor: "#404040",
      focusBorderColor: "#B49B3C",
    },
  },

  // Animation & Transitions - Smooth and elegant
  animation: {
    duration: {
      fast: "200ms",
      normal: "300ms",
      slow: "500ms",
    },
    easing: {
      default: "cubic-bezier(0.4, 0, 0.2, 1)",
      in: "cubic-bezier(0.4, 0, 1, 1)",
      out: "cubic-bezier(0, 0, 0.2, 1)",
      inOut: "cubic-bezier(0.4, 0, 0.2, 1)",
    },
  },

  // Breakpoints
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
}

// CSS Custom Properties Generator
export const generateCSSVariables = () => {
  const { colors, typography, spacing, borderRadius, shadows } = designSystem

  const cssVars: Record<string, string> = {}

  // Generate color variables
  Object.entries(colors).forEach(([colorName, colorShades]) => {
    if (typeof colorShades === "object") {
      Object.entries(colorShades).forEach(([shade, value]) => {
        cssVars[`--color-${colorName}-${shade}`] = value
      })
    }
  })

  // Generate typography variables
  Object.entries(typography.fontSize).forEach(([size, value]) => {
    cssVars[`--font-size-${size}`] = value
  })

  Object.entries(typography.fontWeight).forEach(([weight, value]) => {
    cssVars[`--font-weight-${weight}`] = value
  })

  // Generate spacing variables
  Object.entries(spacing).forEach(([size, value]) => {
    cssVars[`--spacing-${size}`] = value
  })

  // Generate border radius variables
  Object.entries(borderRadius).forEach(([size, value]) => {
    cssVars[`--border-radius-${size}`] = value
  })

  // Generate shadow variables
  Object.entries(shadows).forEach(([size, value]) => {
    cssVars[`--shadow-${size}`] = value
  })

  return cssVars
}

// Utility functions for accessing design tokens
export const getColor = (color: string, shade?: string | number) => {
  if (!shade) return designSystem.colors[color as keyof typeof designSystem.colors]
  return designSystem.colors[color as keyof typeof designSystem.colors]?.[shade as keyof any]
}

export const getFontSize = (size: string) => {
  return designSystem.typography.fontSize[size as keyof typeof designSystem.typography.fontSize]
}

export const getSpacing = (size: string) => {
  return designSystem.spacing[size as keyof typeof designSystem.spacing]
}

export const getBorderRadius = (size: string) => {
  return designSystem.borderRadius[size as keyof typeof designSystem.borderRadius]
}

export const getShadow = (size: string) => {
  return designSystem.shadows[size as keyof typeof designSystem.shadows]
}
