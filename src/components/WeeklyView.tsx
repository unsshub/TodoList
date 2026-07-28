import { useState, useCallback, useEffect } from 'react'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { DayColumn } from './DayColumn'
import { useWeekTasks } from '../hooks/useWeekTasks'
import type { Task } from '../lib/types'
import { useUserProfile } from '../hooks/useUserProfile'
import { ACCENT_PALETTE } from '../lib/colors'
import { calcInsertPosition } from '../lib/position'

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
  const { tasks, addTask, toggleTask, deleteTask, moveTask, updateNotes, updateTitle } = useWeekTasks(dates[0], dates[6])
  const { accentColor } = useUserProfile()
  const [title, setTitle] = useState('')
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [copiedTask, setCopiedTask] = useState<Task | null>(null)
  const [copiedToast, setCopiedToast] = useState(false)

  useEffect(() => {
    if (!copiedToast) return
    const id = setTimeout(() => setCopiedToast(false), 2000)
    return () => clearTimeout(id)
  }, [copiedToast])

  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 5 },
  })

  const sensors = useSensors(pointerSensor)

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

  const handleDragStart = useCallback(() => {
    setExpandedIds(new Set())
  }, [])

  const handleToggleExpanded = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const handleDragEnd = useCallback((event: any) => {
    const { active, over } = event
    if (!over) return

    const taskId = (active.id as string).slice(5)
    if (!taskId) return

    const overId = over.id as string

    const task = tasks.find((t) => t.id === taskId)
    if (!task) return

    if (overId.startsWith('day:')) {
      const targetDate = overId.slice(4)
      const dayOpenTasks = tasks.filter((t) => t.date === targetDate && !t.done_at)
      const newPos = dayOpenTasks.length > 0 ? dayOpenTasks[dayOpenTasks.length - 1].position + 1 : 0
      moveTask(taskId, targetDate, newPos)
      return
    }

    if (overId.startsWith('task:')) {
      const overTaskId = overId.slice(5)
      const overTask = tasks.find((t) => t.id === overTaskId)
      if (!overTask) return

      const targetDate = overTask.date
      const dayOpenTasks = tasks.filter((t) => t.date === targetDate && !t.done_at)
      const overIndex = dayOpenTasks.findIndex((t) => t.id === overTaskId)
      if (overIndex >= 0) {
        const newPos = calcInsertPosition(dayOpenTasks, overIndex)
        moveTask(taskId, targetDate, newPos)
      }
    }
  }, [tasks, moveTask])

  const handleCopy = useCallback((task: Task) => {
    setCopiedTask(task)
    setCopiedToast(true)
  }, [])

  const handlePaste = useCallback(async (task: Task, targetDate: string) => {
    await addTask(task.title, targetDate, task.notes ?? undefined)
  }, [addTask])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tighter text-zinc-900 dark:text-zinc-100 mb-1">
            Plan your week
          </h1>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">{today}</p>
          {copiedToast && (
            <p className="text-sm text-emerald-500 dark:text-emerald-400 mt-1 animate-pulse">
              Copied{'\u00A0'}:{'\u00A0'}{copiedTask?.title}
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-1.5 sm:gap-2 mb-6 sm:mb-8">
        <input
          placeholder="Add task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className="min-w-0 flex-1 max-w-[180px] sm:max-w-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 sm:px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20 focus:border-accent-500 transition-colors"
        />
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-[130px] sm:w-auto rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 sm:px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-accent-500/20 focus:border-accent-500 transition-colors"
        />
        <button
          type="button"
          aria-label="Add task"
          onClick={handleSubmit}
          className="shrink-0 flex items-center justify-center w-9 h-9 sm:w-auto sm:px-4 sm:h-auto rounded-lg text-white text-sm font-semibold hover:brightness-110 transition-all"
          style={{ backgroundColor: ACCENT_PALETTE[accentColor].hex }}
        >
          <span>+</span>
        </button>
      </div>

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-col gap-5 sm:gap-6">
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
               onUpdateTitle={updateTitle}
               accentColor={accentColor}
               copiedTask={copiedTask}
               onPasteTask={handlePaste}
            onCopy={handleCopy}
              expandedIds={expandedIds}
              onToggleExpanded={handleToggleExpanded}
            />
          ))}
        </div>
      </DndContext>
    </div>
  )
}
