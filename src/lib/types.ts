export interface TodoList {
  id: string
  name: string
  emoji: string
  user_id: string
}

export interface Task {
  id: string
  title: string
  list_id: string
  user_id: string
  created_at: string
  done_at: string | null
  due_at: string | null
}
