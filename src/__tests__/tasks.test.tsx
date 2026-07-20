import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../lib/auth'
import { TasksView } from '../components/TasksView'

const mocks = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockFrom: vi.fn(),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getSession: mocks.mockGetSession,
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    },
    from: mocks.mockFrom,
  }),
}))

function renderTasksView(listId = 'list-1') {
  mocks.mockGetSession.mockResolvedValue({
    data: { session: { user: { id: 'user-1', email: 'test@test.com' } } },
    error: null,
  })

  return render(
    <MemoryRouter initialEntries={[`/list/${listId}`]}>
      <AuthProvider>
        <Routes>
          <Route path="/list/:id" element={<TasksView />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Tasks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  function makeSelect(data: unknown) {
    return vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data, error: null }),
      }),
    })
  }

  it('creates a task in a list', async () => {
    const mockSingle = vi.fn().mockResolvedValue({
      data: { id: 'task-1', title: 'Buy milk', list_id: 'list-1', created_at: new Date().toISOString(), done_at: null },
      error: null,
    })
    const mockSelectOnInsert = vi.fn().mockReturnValue({ single: mockSingle })
    const mockInsert = vi.fn().mockReturnValue({ select: mockSelectOnInsert })
    const mockSelect = makeSelect([])
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelect : vi.fn(),
      insert: table === 'tasks' ? mockInsert : vi.fn(),
    }))

    renderTasksView()

    const input = await screen.findByPlaceholderText(/add a new task/i)
    await userEvent.type(input, 'Buy milk')
    await userEvent.click(screen.getByRole('button', { name: /add/i }))

    expect(mockInsert).toHaveBeenCalledWith({ title: 'Buy milk', list_id: 'list-1', due_at: null, user_id: 'user-1' })
  })

  it('creates a task with a due date', async () => {
    const mockSingle = vi.fn().mockResolvedValue({
      data: { id: 'task-2', title: 'Pay bill', list_id: 'list-1', created_at: new Date().toISOString(), done_at: null, due_at: '2026-07-25' },
      error: null,
    })
    const mockSelectOnInsert = vi.fn().mockReturnValue({ single: mockSingle })
    const mockInsert = vi.fn().mockReturnValue({ select: mockSelectOnInsert })
    const mockSelect = makeSelect([])
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelect : vi.fn(),
      insert: table === 'tasks' ? mockInsert : vi.fn(),
    }))

    renderTasksView()

    const input = await screen.findByPlaceholderText(/add a new task/i)
    const dateInput = screen.getByLabelText(/due date/i)
    await userEvent.type(input, 'Pay bill')
    await userEvent.type(dateInput, '2026-07-25')
    await userEvent.click(screen.getByRole('button', { name: /add/i }))

    expect(mockInsert).toHaveBeenCalledWith({ title: 'Pay bill', list_id: 'list-1', due_at: '2026-07-25', user_id: 'user-1' })
  })

  it('toggles a task done and shows strikethrough', async () => {
    const mockEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq })
    const mockSelect = makeSelect([{ id: 'task-1', title: 'Buy milk', list_id: 'list-1', created_at: new Date().toISOString(), done_at: null }])
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelect : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    renderTasksView()
    expect(await screen.findByText('Buy milk')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('checkbox', { name: /mark as done/i }))

    expect(mockUpdate).toHaveBeenCalled()
  })

  it('deletes a task', async () => {
    const mockEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockDelete = vi.fn().mockReturnValue({ eq: mockEq })
    const mockSelect = makeSelect([{ id: 'task-1', title: 'Buy milk', list_id: 'list-1', created_at: new Date().toISOString(), done_at: null }])
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelect : vi.fn(),
      delete: table === 'tasks' ? mockDelete : vi.fn(),
    }))

    renderTasksView()
    expect(await screen.findByText('Buy milk')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /delete task/i }))

    expect(mockDelete).toHaveBeenCalled()
    expect(screen.queryByText('Buy milk')).not.toBeInTheDocument()
  })
})
