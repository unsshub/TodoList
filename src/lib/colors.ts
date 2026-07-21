export const ACCENT_PALETTE = {
  orange: {
    hex: '#f97316',
    hexDark: '#fb923c',
    lightBg: '#fff7ed',
    darkBg: 'rgba(249,115,22,0.15)',
  },
  pink: {
    hex: '#ec4899',
    hexDark: '#f472b6',
    lightBg: '#fdf2f8',
    darkBg: 'rgba(236,72,153,0.15)',
  },
  blue: {
    hex: '#3b82f6',
    hexDark: '#60a5fa',
    lightBg: '#eff6ff',
    darkBg: 'rgba(59,130,246,0.15)',
  },
  green: {
    hex: '#22c55e',
    hexDark: '#4ade80',
    lightBg: '#f0fdf4',
    darkBg: 'rgba(34,197,94,0.15)',
  },
} as const

export type AccentColor = keyof typeof ACCENT_PALETTE
