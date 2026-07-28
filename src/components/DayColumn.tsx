import { useMemo } from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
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
  onUpdateTitle?: (taskId: string, title: string) => void
  onCopy?: (task: Task) => void
  copiedTask?: Task | null
  onPasteTask?: (task: Task, targetDate: string) => void
  accentColor?: AccentColor
  expandedIds: Set<string>
  onToggleExpanded: (id: string) => void
}

function DraggableTask({
  task,
  accentColor,
  isExpanded,
  onToggle,
  onDelete,
  onUpdateNotes,
  onUpdateTitle,
  onCopy,
  onToggleExpanded,
}: {
  task: Task
  accentColor: AccentColor
  isExpanded: boolean
  onToggle: (task: Task) => void
  onDelete: (id: string) => void
  onUpdateNotes?: (taskId: string, notes: string) => void
  onUpdateTitle?: (taskId: string, title: string) => void
  onCopy?: (task: Task) => void
  onToggleExpanded: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task:${task.id}`,
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 50 }
    : undefined

  return (
    <div
      ref={setNodeRef}
      data-task-id={task.id}
      onClick={onToggleExpanded}
      className={`group flex flex-col px-2 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors ${isDragging ? 'opacity-40' : ''} touch-none`}
      style={style}
      {...listeners}
      {...attributes}
    >
      <TaskCard
        task={task}
        accentColor={accentColor}
        isExpanded={isExpanded}
        onToggle={onToggle}
        onDelete={onDelete}
        onUpdateNotes={onUpdateNotes}
        onUpdateTitle={onUpdateTitle}
        onCopy={onCopy}
      />
    </div>
  )
}

export function DayColumn({ date, today, tasks, onToggleTask, onDeleteTask, onUpdateNotes, onUpdateTitle, onCopy, copiedTask, onPasteTask, accentColor = 'blue', expandedIds, onToggleExpanded }: DayColumnProps) {
  const label = getDayLabel(date, today)
  const formatted = formatDate(date)

  const { setNodeRef: setColumnRef, isOver: isColumnOver } = useDroppable({
    id: `day:${date}`,
  })

  const openTasks = useMemo(() => tasks.filter((t) => !t.done_at), [tasks])
  const doneTasks = useMemo(() => tasks.filter((t) => t.done_at), [tasks])

  const noTasks = openTasks.length === 0 && doneTasks.length === 0

  return (
    <div
      ref={setColumnRef}
      role="region"
      aria-label={label}
      className={`flex flex-col gap-3 max-w-lg rounded-xl p-3 sm:p-4 transition-colors ${isColumnOver ? 'bg-accent-50/50 dark:bg-emerald-950/20 ring-2 ring-accent-500/30 dark:ring-emerald-500/30' : ''}`}
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{label}</span>
          {copiedTask && copiedTask.date !== date && (
            <button
              type="button"
              aria-label="Paste task"
              onClick={(e) => { e.stopPropagation(); onPasteTask?.(copiedTask, date) }}
              className="text-xs font-medium text-accent-500 dark:text-emerald-400 hover:underline"
            >
              Paste
            </button>
          )}
        </div>
        <span className="text-sm text-zinc-400 dark:text-zinc-500">{formatted}</span>
      </div>

      <div className="flex flex-col gap-1">
        {openTasks.map((task) => (
          <DraggableTask
            key={task.id}
            task={task}
            accentColor={accentColor}
            isExpanded={expandedIds.has(task.id)}
            onToggle={onToggleTask}
            onDelete={onDeleteTask}
            onUpdateNotes={onUpdateNotes}
            onUpdateTitle={onUpdateTitle}
            onCopy={onCopy}
            onToggleExpanded={() => onToggleExpanded(task.id)}
          />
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
        {noTasks && (
          <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">No tasks</p>
        )}
      </div>
    </div>
  )
}
