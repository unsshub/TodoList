import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase not configured.\n\n' +
    '1. Go to your Supabase dashboard → Project Settings → API\n' +
    '2. Copy the "Project URL" and "anon public" key\n' +
    '3. Create /home/unss/TodoList/.env with:\n\n' +
    '   VITE_SUPABASE_URL=https://your-project.supabase.co\n' +
    '   VITE_SUPABASE_ANON_KEY=eyJ...\n'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
