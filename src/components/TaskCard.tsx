import { useEffect, useRef, useState } from 'react'
import { ACCENT_PALETTE } from '../lib/colors'
import type { Task } from '../lib/types'
import type { AccentColor } from '../lib/colors'

export interface TaskCardProps {
  task: Task
  accentColor: AccentColor
  isExpanded?: boolean
  onToggle: (task: Task) => void
  onDelete: (id: string) => void
  onUpdateNotes?: (taskId: string, notes: string) => void
  onUpdateTitle?: (taskId: string, title: string) => void
  onCopy?: (task: Task) => void
}

export function TaskCard({ task, accentColor, isExpanded = false, onToggle, onDelete, onUpdateNotes, onUpdateTitle, onCopy }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const [showError, setShowError] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isExpanded && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [isExpanded])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleBlur = () => {
    const value = textareaRef.current?.value ?? ''
    if (value !== (task.notes ?? '')) {
      onUpdateNotes?.(task.id, value)
    }
  }

  const startEditing = () => {
    setEditValue(task.title)
    setShowError(false)
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setEditValue('')
    setShowError(false)
  }

  const saveTitle = () => {
    const trimmed = editValue.trim()
    if (!trimmed) {
      setShowError(true)
      return
    }
    if (trimmed !== task.title) {
      onUpdateTitle?.(task.id, trimmed)
    }
    setIsEditing(false)
    setShowError(false)
  }

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      saveTitle()
    } else if (e.key === 'Escape') {
      cancelEditing()
    }
  }

  if (task.done_at) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          role="checkbox"
          aria-checked={true}
          aria-label="Mark as not done"
          onClick={(e) => { e.stopPropagation(); onToggle(task) }}
          className="shrink-0 w-5 h-5 sm:w-4 sm:h-4 rounded flex items-center justify-center transition-colors"
          style={{ backgroundColor: ACCENT_PALETTE[accentColor].hex }}
        >
          <svg viewBox="0 0 12 12" className="w-3 h-3 sm:w-2.5 sm:h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 6l3 3 5-5" />
          </svg>
        </button>
        <span className="flex-1 text-[19px] text-zinc-500 dark:text-zinc-400 line-through">{task.title}</span>
        <button
          type="button"
          aria-label="Delete task"
          onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
          className="shrink-0 text-zinc-300 dark:text-zinc-600 hover:text-rose-500 dark:hover:text-rose-400 transition-all text-xs"
        >
          ✕
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center gap-2 cursor-grab active:cursor-grabbing">
        <button
          type="button"
          role="checkbox"
          aria-checked={false}
          aria-label="Mark as done"
          onClick={(e) => { e.stopPropagation(); onToggle(task) }}
          className="shrink-0 w-5 h-5 sm:w-4 sm:h-4 rounded border border-zinc-300 dark:border-zinc-600 hover:border-accent-500 dark:hover:border-emerald-400 transition-colors"
        />
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => { setEditValue(e.target.value); setShowError(false) }}
            onKeyDown={handleTitleKeyDown}
            onBlur={saveTitle}
            onClick={(e) => e.stopPropagation()}
            className={`flex-1 text-[19px] bg-transparent text-zinc-900 dark:text-zinc-100 outline-none border-b-2 ${showError ? 'border-red-500' : 'border-accent-500 dark:border-emerald-400'} transition-colors`}
          />
        ) : (
          <span className="flex-1 text-[19px] text-zinc-900 dark:text-zinc-100">{task.title}</span>
        )}
        {!isEditing && (
          <button
            type="button"
            aria-label="Edit title"
            onClick={(e) => { e.stopPropagation(); startEditing() }}
            className="shrink-0 text-zinc-300 dark:text-zinc-600 hover:text-zinc-500 dark:hover:text-zinc-400 transition-all text-xs opacity-0 group-hover:opacity-100"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M11.5 1.5l3 3L5 14H2v-3l9.5-9.5z" />
            </svg>
          </button>
        )}
        {!isEditing && (
          <button
            type="button"
            aria-label="Copy task"
            onClick={(e) => { e.stopPropagation(); onCopy?.(task) }}
            className="shrink-0 text-zinc-300 dark:text-zinc-600 hover:text-zinc-500 dark:hover:text-zinc-400 transition-all text-xs opacity-0 group-hover:opacity-100"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="2" width="10" height="12" rx="1" />
              <rect x="6" y="5" width="7" height="9" rx="0.5" />
            </svg>
          </button>
        )}
        {!isEditing && task.notes && (
          <span aria-label="Has notes" className="shrink-0 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ACCENT_PALETTE[accentColor].hex }} />
        )}
        <button
          type="button"
          aria-label="Delete task"
          onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
          className="shrink-0 text-zinc-300 dark:text-zinc-600 hover:text-rose-500 dark:hover:text-rose-400 transition-all text-xs"
        >
          ✕
        </button>
      </div>
      {isExpanded && (
        <textarea
          ref={textareaRef}
          aria-label="Notes"
          defaultValue={task.notes ?? ''}
          onBlur={handleBlur}
          onClick={(e) => e.stopPropagation()}
          rows={3}
          className="w-full mt-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-[17px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20 focus:border-accent-500 transition-colors resize-none"
        />
      )}
    </>
  )
}