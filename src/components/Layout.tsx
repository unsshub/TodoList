import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useDarkMode } from '../hooks/useDarkMode'
import { SignOut, List, CalendarCheck, ClipboardText, SunDim, MoonStars } from '@phosphor-icons/react'

export function Layout() {
  const { user, signOut } = useAuth()
  const { dark, toggle } = useDarkMode()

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
            <nav className="hidden sm:flex items-center gap-1">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-accent-600 dark:text-emerald-400 bg-accent-50 dark:bg-emerald-950/50'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`
                }
              >
                <CalendarCheck size={16} />
                Today
              </NavLink>
              <NavLink
                to="/lists"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-accent-600 dark:text-emerald-400 bg-accent-50 dark:bg-emerald-950/50'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`
                }
              >
                <List size={16} />
                My Lists
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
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
