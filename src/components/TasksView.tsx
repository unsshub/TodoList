import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTasks } from '../hooks/useTasks'
import { ArrowLeft, Plus, TrashSimple, CalendarBlank, CheckCircle, Circle } from '@phosphor-icons/react'
import type { Task } from '../lib/types'

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const TaskRow = ({ task, onToggle, onDelete }: { task: Task; onToggle: () => void; onDelete: () => void }) => {
  const isDone = task.done_at !== null

  return (
    <div className={`group flex items-start gap-3 px-4 py-3 rounded-xl transition-colors ${
      isDone
        ? 'bg-zinc-50 dark:bg-zinc-800/50'
        : 'bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/80'
    }`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={isDone}
        aria-label={isDone ? 'Mark as not done' : 'Mark as done'}
        onClick={onToggle}
        className={`mt-0.5 shrink-0 transition-colors ${
          isDone ? 'text-accent-500 dark:text-emerald-400' : 'text-zinc-300 dark:text-zinc-600 hover:text-accent-400 dark:hover:text-emerald-400'
        }`}
      >
        {isDone ? <CheckCircle size={20} weight="fill" /> : <Circle size={20} />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm leading-relaxed ${isDone ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'}`}>
          {task.title}
        </p>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-zinc-400 dark:text-zinc-500">{formatDate(task.created_at)}</span>
          {task.due_at && (
            <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
              <CalendarBlank size={12} />
              {task.due_at}
            </span>
          )}
          {task.done_at && (
            <span className="text-xs text-accent-500 dark:text-emerald-400">Done {formatDate(task.done_at)}</span>
          )}
        </div>
      </div>

      <button
        type="button"
        aria-label="Delete task"
        onClick={onDelete}
        className="shrink-0 text-zinc-300 dark:text-zinc-600 hover:text-rose-500 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
      >
        <TrashSimple size={16} />
      </button>
    </div>
  )
}

export function TasksView() {
  const { id: listId } = useParams<{ id: string }>()
  const { sortedTasks, addTask, toggleTask, deleteTask } = useTasks(listId)
  const [title, setTitle] = useState('')
  const [dueAt, setDueAt] = useState('')
  const [adding, setAdding] = useState(false)

  const handleAdd = async () => {
    if (!title.trim() || adding) return
    setAdding(true)
    await addTask(title, dueAt || undefined)
    setTitle('')
    setDueAt('')
    setAdding(false)
  }

  const openTasks = sortedTasks.filter((t) => !t.done_at)
  const doneTasks = sortedTasks.filter((t) => t.done_at)

  return (
    <div>
      <Link
        to="/lists"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors mb-6"
      >
        <ArrowLeft size={14} />
        Back to lists
      </Link>

      <h1 className="text-3xl font-semibold tracking-tighter text-zinc-900 dark:text-zinc-100 mb-6">Tasks</h1>

      <div className="flex items-start gap-3 mb-8 p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 transition-colors">
        <div className="flex-1 space-y-2">
          <input
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20 dark:focus:ring-emerald-500/20 focus:border-accent-500 dark:focus:border-emerald-500 transition-colors"
          />
          <input
            type="date"
            aria-label="Due date"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-sm text-zinc-500 dark:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-accent-500/20 dark:focus:ring-emerald-500/20 focus:border-accent-500 dark:focus:border-emerald-500 transition-colors"
          />
        </div>
        <button
          type="button"
          disabled={!title.trim() || adding}
          onClick={handleAdd}
          className="flex items-center gap-1.5 rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-600 dark:hover:bg-emerald-400 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus size={16} weight="bold" />
          Add
        </button>
      </div>

      {sortedTasks.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
            <CalendarBlank size={28} className="text-zinc-300 dark:text-zinc-600" />
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">No tasks yet. Add one above.</p>
        </div>
      ) : (
        <div className="space-y-1">
          {openTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={() => toggleTask(task)}
              onDelete={() => deleteTask(task.id)}
            />
          ))}
          {doneTasks.length > 0 && (
            <>
              <div className="pt-4 pb-2">
                <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                  Done ({doneTasks.length})
                </p>
              </div>
              {doneTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => toggleTask(task)}
                  onDelete={() => deleteTask(task.id)}
                />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
