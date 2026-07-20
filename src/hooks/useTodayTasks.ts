import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Task } from '../lib/types'

export function useTodayTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    if (!user) return
    const today = new Date().toISOString().split('T')[0]
    supabase.from('tasks').select('*').eq('due_at', today).eq('user_id', user.id).then(({ data, error }) => {
      if (error) console.error(error)
      else if (data) setTasks(data as Task[])
    })
  }, [user])

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.done_at !== null && b.done_at === null) return 1
    if (a.done_at === null && b.done_at !== null) return -1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return { tasks: sortedTasks }
}
