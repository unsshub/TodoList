import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AuthProvider } from '../lib/auth'
import { useUserProfile, resetUserProfile } from '../hooks/useUserProfile'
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

describe('useUserProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetUserProfile()
    mocks.mockGetSession.mockResolvedValue({
      data: { session: { user: { id: 'user-1', email: 'test@test.com' } } },
      error: null,
    })
  })

  it('reads accent_color from user_profiles', async () => {
    const mockSingle = vi.fn().mockResolvedValue({
      data: { id: 'user-1', accent_color: 'pink' },
      error: null,
    })
    const mockEq = vi.fn().mockReturnValue({ single: mockSingle })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
    mocks.mockFrom.mockReturnValue({ select: mockSelect })

    const { result } = renderHook(() => useUserProfile(), { wrapper })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.accentColor).toBe('pink')
  })

  it('defaults to blue when no profile exists', async () => {
    const mockSingle = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'not found', details: '', hint: '', code: 'PGRST116' },
    })
    const mockEq = vi.fn().mockReturnValue({ single: mockSingle })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
    mocks.mockFrom.mockReturnValue({ select: mockSelect })

    const { result } = renderHook(() => useUserProfile(), { wrapper })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.accentColor).toBe('blue')
  })
})
