import { DayColumn } from './DayColumn'
import { useWeekTasks } from '../hooks/useWeekTasks'
import { useUserProfile } from '../hooks/useUserProfile'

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
  const { tasks, addTask, toggleTask, deleteTask, moveTask } = useWeekTasks(dates[0], dates[6])
  const { accentColor } = useUserProfile()

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter text-zinc-900 dark:text-zinc-100 mb-1">
            Plan your week
          </h1>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">{today}</p>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {dates.map((date) => (
          <DayColumn
            key={date}
            date={date}
            today={todayStr}
            tasks={tasks.filter((t) => t.date === date)}
            onAddTask={addTask}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
            onMoveTask={moveTask}
            accentColor={accentColor}
          />
        ))}
      </div>
    </div>
  )
}
