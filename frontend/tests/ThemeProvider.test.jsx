import '@testing-library/jest-dom/vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ThemeProvider } from '../src/context/ThemeProvider'
import { useTheme } from '../src/hooks/themeHook'

function ThemeProbe() {
  const { theme } = useTheme()
  return <span>{theme.state}:{theme.value}</span>
}

describe('ThemeProvider', () => {
  let changeListener
  let mediaQuery

  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = ''

    mediaQuery = {
      matches: false,
      addEventListener: vi.fn((event, listener) => {
        changeListener = listener
      }),
      removeEventListener: vi.fn(),
    }
    vi.stubGlobal('matchMedia', vi.fn(() => mediaQuery))
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = ''
  })

  it('updates the system theme without rendering the dropdown', () => {
    const { unmount } = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    )

    expect(screen.getByText('system:light')).toBeInTheDocument()
    expect(document.documentElement).not.toHaveClass('dark')

    act(() => {
      changeListener({ matches: true })
    })

    expect(screen.getByText('system:dark')).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')

    unmount()
    expect(mediaQuery.removeEventListener).toHaveBeenCalledWith('change', changeListener)
  })
})
