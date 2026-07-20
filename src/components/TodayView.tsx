import { Link } from 'react-router-dom'
import { useTodayTasks } from '../hooks/useTodayTasks'
import { CalendarBlank, ListBullets } from '@phosphor-icons/react'

export function TodayView() {
  const { tasks } = useTodayTasks()

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const openTasks = tasks.filter((t) => !t.done_at)
  const doneTasks = tasks.filter((t) => t.done_at)

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter text-zinc-900 dark:text-zinc-100 mb-1">Today</h1>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">{today}</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-accent-50 dark:bg-emerald-950/50 flex items-center justify-center">
          <CalendarBlank size={24} className="text-accent-500 dark:text-emerald-400" />
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
            <CalendarBlank size={28} className="text-zinc-300 dark:text-zinc-600" />
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">No tasks due today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {openTasks.map((task) => (
            <Link
              key={task.id}
              to={`/list/${task.list_id}`}
              className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm dark:hover:shadow-zinc-900/50 transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                <ListBullets size={16} className="text-zinc-400 dark:text-zinc-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-900 dark:text-zinc-100 font-medium truncate">{task.title}</p>
              </div>
            </Link>
          ))}

          {doneTasks.length > 0 && (
            <>
              <div className="pt-4 pb-1">
                <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                  Done ({doneTasks.length})
                </p>
              </div>
              {doneTasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/list/${task.list_id}`}
                  className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 opacity-60 hover:opacity-100 transition-all"
                >
                  <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                    <ListBullets size={16} className="text-zinc-400 dark:text-zinc-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 line-through truncate">{task.title}</p>
                  </div>
                </Link>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
