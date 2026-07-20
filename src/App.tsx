import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import { AuthPage } from './components/AuthPage'
import { Layout } from './components/Layout'
import { TodoApp } from './components/TodoApp'
import { TasksView } from './components/TasksView'
import { TodayView } from './components/TodayView'

function AppInner() {
  const { user, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!user) return <AuthPage />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<TodayView />} />
        <Route path="/lists" element={<TodoApp />} />
        <Route path="/list/:id" element={<TasksView />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
