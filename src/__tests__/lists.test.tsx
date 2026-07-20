import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../lib/auth'
import { TodoApp } from '../components/TodoApp'

const mocks = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockFrom: vi.fn(),
  mockOnAuthChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getSession: mocks.mockGetSession,
      onAuthStateChange: mocks.mockOnAuthChange,
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    },
    from: mocks.mockFrom,
  }),
}))

function renderLists() {
  return render(
    <MemoryRouter initialEntries={['/lists']}>
      <AuthProvider>
        <Routes>
          <Route path="/lists" element={<TodoApp />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Lists', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockGetSession.mockResolvedValue({
      data: { session: { user: { id: 'user-1', email: 'test@test.com' } } },
      error: null,
    })
  })

  it('shows empty list state with create form', async () => {
    const mockSelect = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ data: [], error: null }) })
    mocks.mockFrom.mockReturnValue({ select: mockSelect })

    renderLists()
    expect(await screen.findByRole('heading', { name: /my lists/i })).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/new list name/i)).toBeInTheDocument()
  })

  it('creates a new list', async () => {
    const mockSingle = vi.fn().mockResolvedValue({ data: { id: 'list-1', name: 'Work', emoji: '💼', user_id: 'user-1' }, error: null })
    const mockSelectOnInsert = vi.fn().mockReturnValue({ single: mockSingle })
    const mockInsert = vi.fn().mockReturnValue({ select: mockSelectOnInsert })
    const mockListSelect = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ data: [], error: null }) })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'lists' ? mockListSelect : vi.fn(),
      insert: table === 'lists' ? mockInsert : vi.fn(),
    }))

    renderLists()
    await screen.findByPlaceholderText(/new list name/i)

    const input = screen.getByPlaceholderText(/new list name/i)
    await userEvent.type(input, 'Work')
    await userEvent.click(screen.getByRole('button', { name: /create list/i }))

    expect(mockInsert).toHaveBeenCalledWith({ name: 'Work', emoji: '', user_id: 'user-1' })
  })

  it('renames a list', async () => {
    const mockUpdate = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: null, error: null }),
    })
    const mockListSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: [{ id: 'list-1', name: 'Work', emoji: '💼' }], error: null }),
    })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'lists' ? mockListSelect : vi.fn(),
      update: table === 'lists' ? mockUpdate : vi.fn(),
    }))

    renderLists()
    await screen.findByText(/work/i)

    const renameButton = screen.getByRole('button', { name: /rename/i })
    await userEvent.click(renameButton)

    const input = screen.getByDisplayValue('Work')
    await userEvent.clear(input)
    await userEvent.type(input, 'Personal')
    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(mockUpdate).toHaveBeenCalledWith({ name: 'Personal' })
  })

  it('deletes a list with all tasks', async () => {
    const mockTaskEq = vi.fn().mockResolvedValue({ data: [{ id: 'task-1', title: 'Buy milk' }], error: null })
    const mockTaskSelect = vi.fn().mockReturnValue({ eq: mockTaskEq })
    const mockListEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockListDelete = vi.fn().mockReturnValue({ eq: mockListEq })
    const mockTaskEq2 = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockTaskIn = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockTaskDelete = vi.fn().mockReturnValue({ eq: mockTaskEq2, in: mockTaskIn })
    const mockListSelect = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: [{ id: 'list-1', name: 'Work', emoji: '💼' }], error: null }),
    })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'lists' ? mockListSelect : table === 'tasks' ? mockTaskSelect : vi.fn(),
      delete: table === 'lists' ? mockListDelete : table === 'tasks' ? mockTaskDelete : vi.fn(),
    }))

    renderLists()
    await screen.findByText(/work/i)

    await userEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(await screen.findByText(/what should happen/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /delete all tasks/i }))
    expect(mockListDelete).toHaveBeenCalled()
  })
})
