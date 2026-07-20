import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { TodoList } from '../lib/types'

export function useLists() {
  const { user } = useAuth()
  const [lists, setLists] = useState<TodoList[]>([])

  const fetchLists = () => {
    if (!user) return
    supabase.from('lists').select('*').eq('user_id', user.id).then(({ data, error }) => {
      if (error) console.error(error)
      else if (data) setLists(data as TodoList[])
    })
  }

  useEffect(() => {
    fetchLists()
  }, [user])

  const addList = async (name: string, emoji: string) => {
    if (!name.trim() || !user) return
    const { data } = await supabase.from('lists').insert({ name: name.trim(), emoji, user_id: user.id }).select().single()
    if (data) {
      setLists((prev) => [...prev, data as TodoList])
      return data as TodoList
    }
  }

  const renameList = async (id: string, name: string) => {
    if (!name.trim()) return
    const { error } = await supabase.from('lists').update({ name: name.trim() }).eq('id', id)
    if (error) console.error(error)
    else setLists((prev) => prev.map((l) => (l.id === id ? { ...l, name: name.trim() } : l)))
  }

  const deleteListLocal = (id: string) => {
    setLists((prev) => prev.filter((l) => l.id !== id))
  }

  return { lists, fetchLists, addList, renameList, deleteListLocal }
}
