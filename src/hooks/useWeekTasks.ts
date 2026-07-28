import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { Task } from '../lib/types'

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0]
}

function getYesterdayStr(today: string): string {
  const d = new Date(today + 'T00:00:00')
  d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
}

function getTomorrowStr(today: string): string {
  const d = new Date(today + 'T00:00:00')
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

export function useWeekTasks(startDate: string, endDate: string) {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const rolloverTasks = async (sourceDate: string, targetDate: string) => {
    if (!user) return
    await supabase
      .from('tasks')
      .update({ date: targetDate })
      .eq('date', sourceDate)
      .eq('user_id', user.id)
      .is('done_at', null)
    fetchTasks()
  }

  // On mount: check localStorage for last visit and rollover if needed
  useEffect(() => {
    if (!user) return
    const today = getTodayStr()
    const lastVisit = localStorage.getItem('lastVisitDate')
    if (lastVisit && lastVisit < today) {
      rolloverTasks(lastVisit, today)
    }
    localStorage.setItem('lastVisitDate', today)
  }, [user])

  // Schedule midnight cutoff
  useEffect(() => {
    if (!user) return
    const now = new Date()
    const msToMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
    const timeoutId = setTimeout(() => {
      const today = getTodayStr()
      const tomorrow = getTomorrowStr(today)
      rolloverTasks(today, tomorrow)
      // Schedule next midnight
      const nextMidnightMs = 24 * 60 * 60 * 1000
      setInterval(() => {
        const today = getTodayStr()
        const tomorrow = getTomorrowStr(today)
        rolloverTasks(today, tomorrow)
      }, nextMidnightMs)
    }, msToMidnight)
    return () => clearTimeout(timeoutId)
  }, [user])

  const fetchTasks = () => {
    if (!user) return
    setLoading(true)
    supabase
      .from('tasks')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (error) console.error(error)
        else if (data) setTasks(data as Task[])
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchTasks()
  }, [user, startDate, endDate])

  const addTask = async (title: string, date: string, notes?: string) => {
    if (!title.trim() || !user) return
    const maxPos = tasks
      .filter((t) => t.date === date && !t.done_at)
      .reduce((max, t) => Math.max(max, t.position), -1)
    const { data } = await supabase
      .from('tasks')
      .insert({ title: title.trim(), date, user_id: user.id, position: maxPos + 1, notes: notes ?? null })
      .select()
      .single()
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
    if (a.position !== b.position) return a.position - b.position
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  const moveTask = async (taskId: string, newDate: string, newPosition: number) => {
    const { error } = await supabase.from('tasks').update({ date: newDate, position: newPosition }).eq('id', taskId)
    if (error) console.error(error)
    else setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, date: newDate, position: newPosition } : t)))
  }

  const updateNotes = async (taskId: string, notes: string) => {
    const { error } = await supabase.from('tasks').update({ notes }).eq('id', taskId)
    if (error) console.error(error)
    else setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, notes } : t)))
  }

  const updateTitle = async (taskId: string, title: string) => {
    const { error } = await supabase.from('tasks').update({ title }).eq('id', taskId)
    if (error) console.error(error)
    else setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, title } : t)))
  }

  return { tasks: sortedTasks, loading, addTask, toggleTask, deleteTask, moveTask, fetchTasks, updateNotes, updateTitle }


}