import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Task } from '../lib/types'

function getISOMonday(d: Date): string {
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(d)
  monday.setDate(d.getDate() + diff)
  return monday.toISOString().split('T')[0]
}

function getMonthRange(now: Date): { start: string; end: string } {
  const year = now.getFullYear()
  const month = now.getMonth()
  const start = new Date(year, month, 1).toISOString().split('T')[0]
  const end = new Date(year, month + 1, 0).toISOString().split('T')[0]
  return { start, end }
}

function getWeekRange(now: Date): { start: string; end: string } {
  const monday = getISOMonday(now)
  const start = new Date(monday)
  const sunday = new Date(start)
  sunday.setDate(start.getDate() + 6)
  return { start: monday, end: sunday.toISOString().split('T')[0] }
}

type RangeType = 'week' | 'month'

export function useRangeTasks(range: RangeType) {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    if (!user) return
    const now = new Date()
    const { start, end } = range === 'week' ? getWeekRange(now) : getMonthRange(now)
    console.log(`[useRangeTasks] range=${range} start=${start} end=${end}`)
    supabase
      .from('tasks')
      .select('*')
      .filter('due_at', 'gte', start)
      .filter('due_at', 'lte', end)
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (error) console.error('[useRangeTasks] error', error)
        else {
          console.log(`[useRangeTasks] returned ${data?.length ?? 0} tasks`)
          if (data) setTasks(data as Task[])
        }
      })
  }, [user, range])

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.done_at !== null && b.done_at === null) return 1
    if (a.done_at === null && b.done_at !== null) return -1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return { tasks: sortedTasks }
}
