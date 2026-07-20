import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Task } from '../lib/types'
import { X } from '@phosphor-icons/react'

interface Props {
  listId: string
  listName: string
  onClose: () => void
  onDeleted: () => void
}

export function DeleteListModal({ listId, listName, onClose, onDeleted }: Props) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [mode, setMode] = useState<'choose' | null>(null)
  const [keepIds, setKeepIds] = useState<Set<string>>(new Set())
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    supabase.from('tasks').select('id, title').eq('list_id', listId).then(({ data, error }) => {
      if (error) console.error(error)
      else if (data) setTasks(data as Task[])
    })
  }, [listId])

  const deleteAll = async () => {
    setDeleting(true)
    const { error: taskErr } = await supabase.from('tasks').delete().eq('list_id', listId)
    if (taskErr) { console.error(taskErr); setDeleting(false); return }
    const { error: listErr } = await supabase.from('lists').delete().eq('id', listId)
    if (listErr) { console.error(listErr); setDeleting(false); return }
    onDeleted()
  }

  const deleteSelected = async () => {
    setDeleting(true)
    const idsToDelete = tasks.filter((t) => !keepIds.has(t.id)).map((t) => t.id)
    if (idsToDelete.length > 0) {
      const { error: taskErr } = await supabase.from('tasks').delete().in('id', idsToDelete)
      if (taskErr) { console.error(taskErr); setDeleting(false); return }
    }
    const keptIds = tasks.filter((t) => keepIds.has(t.id)).map((t) => t.id)
    if (keptIds.length > 0) {
      await supabase.from('tasks').update({ list_id: null }).in('id', keptIds)
    }
    const { error: listErr } = await supabase.from('lists').delete().eq('id', listId)
    if (listErr) { console.error(listErr); setDeleting(false); return }
    onDeleted()
  }

  const toggleKeep = (taskId: string) => {
    setKeepIds((prev) => {
      const next = new Set(prev)
      if (next.has(taskId)) next.delete(taskId)
      else next.add(taskId)
      return next
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/30 dark:bg-zinc-950/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl dark:shadow-zinc-900/50 border border-zinc-200/50 dark:border-zinc-800/50 p-6 transition-colors" role="dialog">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Delete "{listName}"
          </h3>
          <button type="button" onClick={onClose} className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
          What should happen to its tasks?
        </p>

        {!mode ? (
          <div className="space-y-3">
            <button
              type="button"
              disabled={deleting}
              onClick={deleteAll}
              className="w-full rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 px-4 py-2.5 text-sm font-medium hover:bg-rose-100 dark:hover:bg-rose-950 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              Delete all tasks
            </button>
            {tasks.length > 0 && (
              <button
                type="button"
                onClick={() => setMode('choose')}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-4 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 active:scale-[0.98] transition-all"
              >
                Choose tasks to keep
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl text-zinc-400 dark:text-zinc-500 px-4 py-2.5 text-sm hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="max-h-48 overflow-y-auto space-y-1">
              {tasks.map((t) => (
                <label
                  key={t.id}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={keepIds.has(t.id)}
                    onChange={() => toggleKeep(t.id)}
                    className="rounded border-zinc-300 dark:border-zinc-600 text-accent-500 dark:text-emerald-400 focus:ring-accent-500/20 dark:focus:ring-emerald-500/20"
                  />
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{t.title}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={deleteSelected}
                className="flex-1 rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-600 dark:hover:bg-emerald-400 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-4 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
