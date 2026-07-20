import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from '../App'

const mocks = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockSignIn: vi.fn(),
  mockSignUp: vi.fn(),
  mockSignOut: vi.fn(),
  mockOnAuthChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getSession: mocks.mockGetSession,
      onAuthStateChange: mocks.mockOnAuthChange,
      signInWithPassword: mocks.mockSignIn,
      signUp: mocks.mockSignUp,
      signOut: mocks.mockSignOut,
    },
    from: vi.fn().mockReturnValue({ select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ data: [], error: null }) }) }) }),
  }),
}))

describe('Auth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows login page when not authenticated', async () => {
    mocks.mockGetSession.mockResolvedValue({ data: { session: null }, error: null })
    render(<App />)
    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument()
  })

  it('shows today view when authenticated', async () => {
    mocks.mockGetSession.mockResolvedValue({
      data: { session: { user: { email: 'test@test.com' } } },
      error: null,
    })
    render(<App />)
    expect(await screen.findByText('test@test.com')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /today/i })).toBeInTheDocument()
  })
})
