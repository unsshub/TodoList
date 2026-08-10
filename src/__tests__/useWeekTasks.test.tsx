import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { AuthProvider } from '../lib/auth'
import { useWeekTasks } from '../hooks/useWeekTasks'
import { addDays, getTodayStr } from '../lib/dates'
import type { ReactNode } from 'react'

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

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}

describe('useWeekTasks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.mockGetSession.mockResolvedValue({
      data: { session: { user: { id: 'user-1', email: 'test@test.com' } } },
      error: null,
    })
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('catches up all past-dated undone tasks on load when last visit is stale', async () => {
    const today = getTodayStr()
    const threeDaysAgo = addDays(today, -3)
    localStorage.setItem('lastVisitDate', threeDaysAgo)

    const mockIs = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockUserEq = vi.fn().mockReturnValue({ is: mockIs })
    const mockLt = vi.fn().mockReturnValue({ eq: mockUserEq })
    const mockUpdate = vi.fn().mockReturnValue({ lt: mockLt })
    const mockEq = vi.fn().mockResolvedValue({ data: [], error: null })
    const mockLte = vi.fn().mockReturnValue({ eq: mockEq })
    const mockGte = vi.fn().mockReturnValue({ lte: mockLte })
    const mockSelect = vi.fn().mockReturnValue({ gte: mockGte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelect : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    renderHook(() => useWeekTasks(today, addDays(today, 6)), { wrapper })

    await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith({ date: today }))
    expect(mockLt).toHaveBeenCalledWith('date', today)
    expect(mockUserEq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(mockIs).toHaveBeenCalledWith('done_at', null)
  })

  it('does not issue a rollover update when the user already visited today', async () => {
    const today = getTodayStr()
    localStorage.setItem('lastVisitDate', today)

    const mockUpdate = vi.fn()
    const mockEq = vi.fn().mockResolvedValue({ data: [], error: null })
    const mockLte = vi.fn().mockReturnValue({ eq: mockEq })
    const mockGte = vi.fn().mockReturnValue({ lte: mockLte })
    const mockSelect = vi.fn().mockReturnValue({ gte: mockGte })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelect : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    renderHook(() => useWeekTasks(today, addDays(today, 6)), { wrapper })

    await waitFor(() => expect(mockSelect).toHaveBeenCalled())
    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it('queries tasks for the given date range', async () => {
    const mockData = [
      { id: '1', title: 'Task A', date: '2026-07-21', position: 0, created_at: new Date().toISOString(), done_at: null },
    ]
    const mockGte = vi.fn().mockReturnValue({
      lte: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: mockData, error: null }),
      }),
    })
    const mockSelect = vi.fn().mockReturnValue({ gte: mockGte })
    mocks.mockFrom.mockReturnValue({ select: mockSelect })

    const { result } = renderHook(() => useWeekTasks('2026-07-21', '2026-07-27'), { wrapper })

    await waitFor(() => expect(result.current.tasks.length).toBe(1))
    expect(mocks.mockFrom).toHaveBeenCalledWith('tasks')
    expect(mockSelect).toHaveBeenCalledWith('*')
    expect(result.current.tasks[0].title).toBe('Task A')
  })

  it('moveTask updates date and position', async () => {
    const initialTask = { id: '1', title: 'Task A', date: '2026-07-21', position: 0, created_at: new Date().toISOString(), done_at: null }
    const mockGte = vi.fn().mockReturnValue({
      lte: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: [initialTask], error: null }),
      }),
    })
    const mockSelect = vi.fn().mockReturnValue({ gte: mockGte })
    const mockUpdateEq = vi.fn().mockResolvedValue({ data: null, error: null })
    const mockUpdate = vi.fn().mockReturnValue({ eq: mockUpdateEq })
    mocks.mockFrom.mockImplementation((table: string) => ({
      select: table === 'tasks' ? mockSelect : vi.fn(),
      update: table === 'tasks' ? mockUpdate : vi.fn(),
    }))

    const { result } = renderHook(() => useWeekTasks('2026-07-21', '2026-07-27'), { wrapper })

    await waitFor(() => expect(result.current.tasks.length).toBe(1))

    await result.current.moveTask('1', '2026-07-22', 5)

    expect(mockUpdate).toHaveBeenCalledWith({ date: '2026-07-22', position: 5 })
    await waitFor(() => {
      expect(result.current.tasks[0].date).toBe('2026-07-22')
      expect(result.current.tasks[0].position).toBe(5)
    })
  })
})
