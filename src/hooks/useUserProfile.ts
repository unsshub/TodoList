import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { AccentColor } from '../lib/colors'

const DEFAULT_COLOR: AccentColor = 'blue'

let sharedColor: AccentColor = DEFAULT_COLOR
const listeners = new Set<(c: AccentColor) => void>()

export function resetUserProfile() {
  sharedColor = DEFAULT_COLOR
  listeners.clear()
}

function notifyListeners(color: AccentColor) {
  listeners.forEach((l) => l(color))
}

export function useUserProfile() {
  const { user } = useAuth()
  const [accentColor, setAccentColorState] = useState<AccentColor>(sharedColor)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listeners.add(setAccentColorState)
    return () => { listeners.delete(setAccentColorState) }
  }, [])

  useEffect(() => {
    if (!user) return
    setLoading(true)
    supabase
      .from('user_profiles')
      .select('accent_color')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data?.accent_color) {
          const color = data.accent_color as AccentColor
          sharedColor = color
          setAccentColorState(color)
          notifyListeners(color)
        }
        setLoading(false)
      })
  }, [user])

  const setAccentColor = useCallback(async (color: AccentColor) => {
    if (!user) return
    sharedColor = color
    setAccentColorState(color)
    notifyListeners(color)
    await supabase.from('user_profiles').upsert({ id: user.id, accent_color: color })
  }, [user])

  return { accentColor, setAccentColor, loading }
}
