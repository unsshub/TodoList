import { useState, useRef, useEffect } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useDarkMode } from '../hooks/useDarkMode'
import { useUserProfile } from '../hooks/useUserProfile'
import { ACCENT_PALETTE } from '../lib/colors'
import type { AccentColor } from '../lib/colors'
import { SignOut, ClipboardText, SunDim, MoonStars } from '@phosphor-icons/react'

const COLOR_OPTIONS: AccentColor[] = ['orange', 'pink', 'blue', 'green']

export function Layout() {
  const { user, signOut } = useAuth()
  const { dark, toggle } = useDarkMode()
  const { accentColor, setAccentColor } = useUserProfile()
  const [open, setOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClick)
      return () => document.removeEventListener('mousedown', handleClick)
    }
  }, [open])

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-800/50 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-semibold tracking-tight">
              <div className="w-7 h-7 rounded-lg bg-accent-500 flex items-center justify-center">
                <ClipboardText size={16} weight="fill" className="text-white" />
              </div>
              <span className="hidden sm:inline">Todoist</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div ref={popoverRef} className="relative">
              <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-label="Accent color"
                className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: ACCENT_PALETTE[accentColor].hex }}
                />
              </button>
              {open && (
                <div className="absolute right-0 top-full mt-1 p-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-lg flex gap-1">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={color}
                      onClick={() => { setAccentColor(color); setOpen(false) }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${color === accentColor ? 'ring-2 ring-offset-1 ring-zinc-400 dark:ring-zinc-500' : ''}`}
                      style={{ backgroundColor: ACCENT_PALETTE[color].hex }}
                    />
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={toggle}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {dark ? <SunDim size={16} /> : <MoonStars size={16} />}
            </button>
            <span className="hidden sm:block text-sm text-zinc-400 dark:text-zinc-500">{user?.email}</span>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <SignOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
