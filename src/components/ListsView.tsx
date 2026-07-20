import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLists } from '../hooks/useLists'
import { DeleteListModal } from './DeleteListModal'
import { Plus, PencilSimple, TrashSimple, FolderOpen, ListBullets } from '@phosphor-icons/react'
import type { TodoList } from '../lib/types'

const LIST_ICONS = [
  { icon: ListBullets, color: 'text-accent-500 dark:text-emerald-400 bg-accent-50 dark:bg-emerald-950/50' },
  { icon: FolderOpen, color: 'text-sky-500 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50' },
  { icon: ListBullets, color: 'text-violet-500 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/50' },
  { icon: FolderOpen, color: 'text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50' },
  { icon: ListBullets, color: 'text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50' },
  { icon: FolderOpen, color: 'text-teal-500 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50' },
]

export function ListsView() {
  const { lists, addList, renameList, deleteListLocal } = useLists()
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [deletingList, setDeletingList] = useState<TodoList | null>(null)
  const [adding, setAdding] = useState(false)

  const handleAdd = async () => {
    if (!name.trim() || adding) return
    setAdding(true)
    await addList(name, '')
    setName('')
    setAdding(false)
  }

  const startRename = (list: TodoList) => {
    setEditingId(list.id)
    setEditName(list.name)
  }

  const saveRename = async () => {
    if (!editingId || !editName.trim()) return
    await renameList(editingId, editName)
    setEditingId(null)
    setEditName('')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-semibold tracking-tighter text-zinc-900 dark:text-zinc-100">My Lists</h1>
      </div>

      <div className="flex items-center gap-3 mb-8">
        <input
          placeholder="New list name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="flex-1 max-w-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20 dark:focus:ring-emerald-500/20 focus:border-accent-500 dark:focus:border-emerald-500 transition-colors"
        />
        <button
          type="button"
          disabled={!name.trim() || adding}
          onClick={handleAdd}
          className="flex items-center gap-1.5 rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-600 dark:hover:bg-emerald-400 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={16} weight="bold" />
          Create list
        </button>
      </div>

      {lists.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
            <FolderOpen size={28} className="text-zinc-300 dark:text-zinc-600" />
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">No lists yet. Create one above to get started.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lists.map((list, index) => {
            const iconDef = LIST_ICONS[index % LIST_ICONS.length]
            const Icon = iconDef.icon
            const isEditing = editingId === list.id

            return (
              <div
                key={list.id}
                className="group relative bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 p-5 hover:shadow-sm dark:hover:shadow-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveRename()}
                      autoFocus
                      className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-accent-500/20 dark:focus:ring-emerald-500/20 focus:border-accent-500 dark:focus:border-emerald-500 transition-colors"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={saveRename}
                        className="flex-1 rounded-lg bg-accent-500 text-white px-3 py-1.5 text-xs font-medium hover:bg-accent-600 dark:hover:bg-emerald-400 active:scale-[0.98] transition-all"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <Link
                      to={`/list/${list.id}`}
                      className="block mb-3"
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${iconDef.color}`}>
                        <Icon size={20} weight="fill" />
                      </div>
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight mb-0.5 group-hover:text-accent-600 dark:group-hover:text-emerald-400 transition-colors">
                        {list.name}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => startRename(list)}
                        className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                      >
                        <PencilSimple size={12} />
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingList(list)}
                        className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      >
                        <TrashSimple size={12} />
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      )}

      {deletingList && (
        <DeleteListModal
          listId={deletingList.id}
          listName={deletingList.name}
          onClose={() => setDeletingList(null)}
          onDeleted={() => {
            deleteListLocal(deletingList.id)
            setDeletingList(null)
          }}
        />
      )}
    </div>
  )
}
