import { useState, useCallback } from 'react'
import { useAuth } from '../lib/auth'
import { calcInsertPosition } from '../lib/position'
import { ACCENT_PALETTE } from '../lib/colors'
import type { Task } from '../lib/types'
import type { AccentColor } from '../lib/colors'

function getDayLabel(dateStr: string, todayStr: string): string {
  if (dateStr === todayStr) return 'Today'
  const today = new Date(todayStr + 'T00:00:00')
  const date = new Date(dateStr + 'T00:00:00')
  const diff = Math.round((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (diff === 1) return 'Tomorrow'
  return date.toLocaleDateString('en-US', { weekday: 'short' })
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

interface DayColumnProps {
  date: string
  today: string
  tasks: Task[]
  onAddTask: (title: string, date: string) => void
  onToggleTask: (task: Task) => void
  onDeleteTask: (id: string) => void
  onMoveTask: (taskId: string, newDate: string, newPosition: number) => void
  accentColor?: AccentColor
}

export function DayColumn({ date, today, tasks, onAddTask, onToggleTask, onDeleteTask, onMoveTask, accentColor = 'blue' }: DayColumnProps) {
  const { user } = useAuth()
  const label = getDayLabel(date, today)
  const formatted = formatDate(date)
  const [title, setTitle] = useState('')
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)

  const handleSubmit = () => {
    if (!title.trim()) return
    onAddTask(title.trim(), date)
    setTitle('')
  }

  const handleDragStart = useCallback((e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId)
    e.dataTransfer.effectAllowed = 'move'
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDropOnContainer = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOverIdx(null)
    const taskId = e.dataTransfer.getData('text/plain')
    if (!taskId) return
    if (!tasks.some((t) => t.id === taskId)) {
      const newPos = tasks.length > 0 ? tasks[tasks.length - 1].position + 1 : 0
      onMoveTask(taskId, date, newPos)
    }
  }, [tasks, date, onMoveTask])

  const handleDragOverCard = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverIdx(index)
  }, [])

  const handleDragLeaveCard = useCallback(() => {
    setDragOverIdx(null)
  }, [])

  const handleDropOnCard = useCallback((e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverIdx(null)
    const taskId = e.dataTransfer.getData('text/plain')
    if (!taskId) return
    const newPos = calcInsertPosition(tasks, dropIndex)
    onMoveTask(taskId, date, newPos)
  }, [tasks, date, onMoveTask])

  const openTasks = tasks.filter((t) => !t.done_at)
  const doneTasks = tasks.filter((t) => t.done_at)

  return (
    <div
      role="region"
      aria-label={label}
      className="w-[240px] flex flex-col gap-3 shrink-0"
      onDragOver={handleDragOver}
      onDrop={handleDropOnContainer}
    >
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{label}</span>
        <span className="text-xs text-zinc-400 dark:text-zinc-500">{formatted}</span>
      </div>

      {user && (
        <input
          placeholder="Add task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20 dark:focus:ring-emerald-500/20 focus:border-accent-500 dark:focus:border-emerald-500 transition-colors"
        />
      )}

      <div className="flex flex-col gap-1 min-h-[80px]">
        {openTasks.map((task, i) => (
          <div
            key={task.id}
            data-task-id={task.id}
            draggable
            onDragStart={(e) => handleDragStart(e, task.id)}
            onDragOver={(e) => handleDragOverCard(e, i)}
            onDragLeave={handleDragLeaveCard}
            onDrop={(e) => handleDropOnCard(e, i)}
            className={`group flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-grab active:cursor-grabbing ${dragOverIdx === i ? 'ring-2 ring-accent-500/50 dark:ring-emerald-500/50' : ''}`}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={false}
              aria-label="Mark as done"
              onClick={() => onToggleTask(task)}
              className="shrink-0 w-4 h-4 rounded border border-zinc-300 dark:border-zinc-600 hover:border-accent-500 dark:hover:border-emerald-400 transition-colors"
            />
            <span className="flex-1 text-sm text-zinc-900 dark:text-zinc-100 truncate">{task.title}</span>
            <button
              type="button"
              aria-label="Delete task"
              onClick={() => onDeleteTask(task.id)}
              className="shrink-0 text-zinc-300 dark:text-zinc-600 hover:text-rose-500 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all text-xs"
            >
              ✕
            </button>
          </div>
        ))}
        {doneTasks.length > 0 && openTasks.length > 0 && (
          <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-1" />
        )}
        {doneTasks.map((task) => (
          <div
            key={task.id}
            className="group flex items-center gap-2 px-2 py-1.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity"
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={true}
              aria-label="Mark as not done"
              onClick={() => onToggleTask(task)}
              className="shrink-0 w-4 h-4 rounded flex items-center justify-center transition-colors"
              style={{ backgroundColor: ACCENT_PALETTE[accentColor].hex }}
            >
              <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 6l3 3 5-5" />
              </svg>
            </button>
            <span className="flex-1 text-sm text-zinc-500 dark:text-zinc-400 line-through truncate">{task.title}</span>
            <button
              type="button"
              aria-label="Delete task"
              onClick={() => onDeleteTask(task.id)}
              className="shrink-0 text-zinc-300 dark:text-zinc-600 hover:text-rose-500 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all text-xs"
            >
              ✕
            </button>
          </div>
        ))}
        {openTasks.length === 0 && doneTasks.length === 0 && (
          <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">No tasks</p>
        )}
      </div>
    </div>
  )
}
