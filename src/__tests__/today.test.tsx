import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../lib/auth'
import { TodayView } from '../components/TodayView'

const mocks = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockFrom: vi.fn(),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getSession: mocks.mockGetSession,
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
    from: mocks.mockFrom,
  }),
}))

function renderTodayView() {
  mocks.mockGetSession.mockResolvedValue({
    data: { session: { user: { id: 'user-1', email: 'test@test.com' } } },
    error: null,
  })

  return render(
    <MemoryRouter initialEntries={['/']}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<TodayView />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('TodayView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows tasks due today across all lists', async () => {
    const today = new Date().toISOString().split('T')[0]
    const mockEq2 = vi.fn().mockResolvedValue({
      data: [
        {
          id: 'task-1',
          title: 'Pay bills',
          list_id: 'list-1',
          created_at: new Date().toISOString(),
          done_at: null,
          due_at: today,
        },
      ],
      error: null,
    })
    const mockEq1 = vi.fn().mockReturnValue({ eq: mockEq2 })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq1 })
    mocks.mockFrom.mockReturnValue({ select: mockSelect })

    renderTodayView()
    expect(await screen.findByText('Pay bills')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /today/i })).toBeInTheDocument()
  })

  it('shows empty state when no tasks due today', async () => {
    const mockEq2 = vi.fn().mockResolvedValue({ data: [], error: null })
    const mockEq1 = vi.fn().mockReturnValue({ eq: mockEq2 })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq1 })
    mocks.mockFrom.mockReturnValue({ select: mockSelect })

    renderTodayView()
    expect(await screen.findByText(/no tasks due today/i)).toBeInTheDocument()
  })
})
