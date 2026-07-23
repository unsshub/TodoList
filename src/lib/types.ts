export interface Task {
  id: string
  title: string
  user_id: string
  created_at: string
  done_at: string | null
  date: string
  position: number
  notes?: string | null
}

export interface UserProfile {
  id: string
  accent_color: 'orange' | 'pink' | 'blue' | 'green'
}
