import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Task } from '../lib/types'

export function useTasks(listId?: string) {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])

  const fetchTasks = () => {
    if (!listId || !user) return
    supabase.from('tasks').select('*').eq('list_id', listId).eq('user_id', user.id).then(({ data, error }) => {
      if (error) console.error(error)
      else if (data) setTasks(data as Task[])
    })
  }

  useEffect(() => {
    fetchTasks()
  }, [listId, user])

  const addTask = async (title: string, dueAt?: string) => {
    if (!title.trim() || !listId || !user) return
    const { data } = await supabase.from('tasks').insert({
      title: title.trim(),
      list_id: listId,
      due_at: dueAt || null,
      user_id: user.id,
    }).select().single()
    if (data) {
      setTasks((prev) => [...prev, data as Task])
      return data as Task
    }
  }

  const toggleTask = async (task: Task) => {
    const doneAt = task.done_at ? null : new Date().toISOString()
    const { error } = await supabase.from('tasks').update({ done_at: doneAt }).eq('id', task.id)
    if (error) console.error(error)
    else setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done_at: doneAt } : t)))
  }

  const deleteTask = async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) console.error(error)
    else setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.done_at !== null && b.done_at === null) return 1
    if (a.done_at === null && b.done_at !== null) return -1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return { tasks, sortedTasks, fetchTasks, addTask, toggleTask, deleteTask }
}
