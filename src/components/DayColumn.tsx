import { useState, useCallback } from 'react'
import { calcInsertPosition } from '../lib/position'
import { TaskCard } from './TaskCard'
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
  onToggleTask: (task: Task) => void
  onDeleteTask: (id: string) => void
  onMoveTask: (taskId: string, newDate: string, newPosition: number) => void
  onUpdateNotes: (taskId: string, notes: string) => void
  accentColor?: AccentColor
}

export function DayColumn({ date, today, tasks, onToggleTask, onDeleteTask, onMoveTask, onUpdateNotes, accentColor = 'blue' }: DayColumnProps) {
  const label = getDayLabel(date, today)
  const formatted = formatDate(date)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const toggleExpanded = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const handleDragStart = useCallback((e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId)
    e.dataTransfer.effectAllowed = 'move'
    setExpandedIds(new Set())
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
      className="flex flex-col gap-3 max-w-lg"
      onDragOver={handleDragOver}
      onDrop={handleDropOnContainer}
    >
      <div className="flex flex-col">
        <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{label}</span>
        <span className="text-sm text-zinc-400 dark:text-zinc-500">{formatted}</span>
      </div>

      <div className="flex flex-col gap-1">
        {openTasks.map((task, i) => (
          <div
            key={task.id}
            data-task-id={task.id}
            draggable
            onDragStart={(e) => handleDragStart(e, task.id)}
            onDragOver={(e) => handleDragOverCard(e, i)}
            onDragLeave={handleDragLeaveCard}
            onDrop={(e) => handleDropOnCard(e, i)}
            onClick={(e) => {
              if ((e.target as HTMLElement).tagName === 'TEXTAREA') return
              toggleExpanded(task.id)
            }}
            className={`group flex flex-col px-2 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors ${dragOverIdx === i ? 'ring-2 ring-accent-500/50 dark:ring-emerald-500/50' : ''}`}
          >
            <TaskCard
              task={task}
              accentColor={accentColor}
              isExpanded={expandedIds.has(task.id)}
              onToggle={onToggleTask}
              onDelete={onDeleteTask}
              onUpdateNotes={onUpdateNotes}
            />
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
            <TaskCard task={task} accentColor={accentColor} onToggle={onToggleTask} onDelete={onDeleteTask} />
          </div>
        ))}
        {openTasks.length === 0 && doneTasks.length === 0 && (
          <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">No tasks</p>
        )}
      </div>
    </div>
  )
}
