import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { AccentColor } from '../lib/colors'

const DEFAULT_COLOR: AccentColor = 'blue'

export function useUserProfile() {
  const { user } = useAuth()
  const [accentColor, setAccentColorState] = useState<AccentColor>(DEFAULT_COLOR)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    supabase
      .from('user_profiles')
      .select('accent_color')
      .eq('id', user.id)
      .single()
      .then(({ data, error }) => {
        if (data?.accent_color) {
          setAccentColorState(data.accent_color as AccentColor)
        }
        setLoading(false)
      })
  }, [user])

  const setAccentColor = async (color: AccentColor) => {
    if (!user) return
    setAccentColorState(color)
    await supabase.from('user_profiles').upsert({ id: user.id, accent_color: color })
  }

  return { accentColor, setAccentColor, loading }
}
