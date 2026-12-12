import '@testing-library/jest-dom/vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, useNavigate } from 'react-router'

import ServerError from '../src/pages/ServerError'
import { useAuth } from '../src/hooks/authHook'

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router')
  return {
    ...actual,
    useNavigate: vi.fn(),
  }
})

vi.mock('../src/hooks/authHook', () => ({
  useAuth: vi.fn(),
}))

describe('ServerError', () => {
  const checkAuth = vi.fn()
  const navigate = vi.fn()

  beforeEach(() => {
    useAuth.mockReturnValue({
      user: { status: 'server error' },
      checkAuth,
    })
    useNavigate.mockReturnValue(navigate)
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('retries authentication automatically when mounted', async () => {
    checkAuth.mockResolvedValue('authenticated')

    render(
      <MemoryRouter>
        <ServerError />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(checkAuth).toHaveBeenCalledTimes(1)
      expect(navigate).toHaveBeenCalledWith('/', { replace: true })
    })
  })

  it('does not navigate when automatic authentication retry fails', async () => {
    checkAuth.mockResolvedValue('unauthenticated')

    render(
      <MemoryRouter>
        <ServerError />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(checkAuth).toHaveBeenCalledTimes(1)
    })
    expect(navigate).not.toHaveBeenCalled()
  })
})