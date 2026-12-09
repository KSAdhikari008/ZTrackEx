// import '@testing-library/jest-dom/vitest'
// import { cleanup, fireEvent, render, screen } from '@testing-library/react'
// import { MemoryRouter } from 'react-router'
// import { describe, it, expect, vi, beforeEach } from 'vitest'

// import Navbar from '../src/components/Navbar'
// import { useAuth } from '../src/hooks/authHook'

// vi.mock('../src/hooks/authHook', () => ({
//   useAuth: vi.fn(),
// }))

// describe('Navbar', () => {
//   beforeEach(() => {
//     cleanup()
//     vi.clearAllMocks()
//     window.localStorage.clear()
//     document.documentElement.classList.remove('dark')

//     useAuth.mockReturnValue({
//       user: { username: 'Alice' },
//       setUser: vi.fn(),
//     })
//   })

//   it('renders the username and main actions', () => {
//     render(
//       <MemoryRouter>
//         <Navbar />
//       </MemoryRouter>
//     )

//     expect(screen.getByText('Good Morning')).toBeInTheDocument()
//     expect(screen.getByText('Alice')).toBeInTheDocument()
//     expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument()
//     expect(screen.getByRole('button', { name: /profile/i })).toBeInTheDocument()
//     expect(screen.getByRole('button', { name: /switch to .* theme/i })).toBeInTheDocument()
//   })

//   it('toggles and persists the theme', () => {
//     render(
//       <MemoryRouter>
//         <Navbar />
//       </MemoryRouter>
//     )

//     fireEvent.click(screen.getByRole('button', { name: /switch to .* theme/i }))

//     expect(document.documentElement).toHaveClass('dark')
//     expect(window.localStorage.getItem('theme')).toBe('dark')
//   })
// })