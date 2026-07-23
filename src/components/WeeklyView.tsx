import { useState } from 'react'
import { DayColumn } from './DayColumn'
import { useWeekTasks } from '../hooks/useWeekTasks'
import { useUserProfile } from '../hooks/useUserProfile'
import { ACCENT_PALETTE } from '../lib/colors'

function getTodayStr(): string {
  const d = new Date()
  return d.toISOString().split('T')[0]
}

function getWeekDates(todayStr: string): string[] {
  const today = new Date(todayStr + 'T00:00:00')
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    return d.toISOString().split('T')[0]
  })
}

export function WeeklyView() {
  const todayStr = getTodayStr()
  const dates = getWeekDates(todayStr)
  const { tasks, addTask, toggleTask, deleteTask, moveTask, updateNotes } = useWeekTasks(dates[0], dates[6])
  const { accentColor } = useUserProfile()
  const [title, setTitle] = useState('')
  const [selectedDate, setSelectedDate] = useState(todayStr)

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const handleSubmit = async () => {
    if (!title.trim()) return
    const task = await addTask(title.trim(), selectedDate)
    if (task) setTitle('')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter text-zinc-900 dark:text-zinc-100 mb-1">
            Plan your week
          </h1>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">{today}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-8">
        <input
          placeholder="Add task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className="min-w-0 flex-1 max-w-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20 focus:border-accent-500 transition-colors"
        />
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-accent-500/20 focus:border-accent-500 transition-colors"
        />
        <button
          type="button"
          aria-label="Add task"
          onClick={handleSubmit}
          className="shrink-0 flex items-center justify-center px-4 rounded-lg text-white text-sm font-semibold hover:brightness-110 transition-all"
          style={{ backgroundColor: ACCENT_PALETTE[accentColor].hex }}
        >
          +
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {dates.map((date) => (
          <DayColumn
            key={date}
            date={date}
            today={todayStr}
            tasks={tasks.filter((t) => t.date === date)}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
            onMoveTask={moveTask}
            onUpdateNotes={updateNotes}
            accentColor={accentColor}
          />
        ))}
      </div>
    </div>
  )
}
