import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import { AuthPage } from './components/AuthPage'
import { Layout } from './components/Layout'
import { WeeklyView } from './components/WeeklyView'

function AppInner() {
  const { user, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!user) return <AuthPage />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<WeeklyView />} />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter basename="/TodoList">
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
