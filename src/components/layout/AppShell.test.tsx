import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'

describe('AppShell & Layer 2 Foundation', () => {
  afterEach(() => {
    document.body.style.overflow = ''
    vi.restoreAllMocks()
  })

  it('renders semantic landmarks, heading, and unofficial concept disclosures', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: 'Campaign Analytics' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Workspace navigation' })).toBeInTheDocument()

    expect(screen.getAllByText(/Unofficial Concept/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/simulated data/i)).toBeInTheDocument()
  })

  it('renders disabled planned TopBar controls with accessible names', () => {
    render(<App />)

    const dateBtn = screen.getByRole('button', { name: 'Date range filter (planned for Layer 4)' })
    const exportBtn = screen.getByRole('button', { name: 'Export CSV (planned for Layer 6)' })

    expect(dateBtn).toBeDisabled()
    expect(exportBtn).toBeDisabled()
  })

  it('renders all six Layer 2 structural placeholders', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 2, name: 'KPI Overview' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Outreach Performance Chart' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Conversion Funnel' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Needs Attention' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Smart Insights' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Campaign Comparison' }),
    ).toBeInTheDocument()
  })

  it('toggles desktop sidebar collapse state via accessible button', () => {
    render(<App />)

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' })
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true')

    fireEvent.click(collapseBtn)

    const expandBtn = screen.getByRole('button', { name: 'Expand sidebar' })
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens mobile drawer with inert background, scroll lock, Escape dismissal, and focus restoration', () => {
    render(<App />)

    const openBtn = screen.getByRole('button', { name: 'Open navigation menu' })
    fireEvent.click(openBtn)

    const dialog = screen.getByRole('dialog', { name: 'Navigation menu' })
    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(document.body.style.overflow).toBe('hidden')

    const mainEl = document.getElementById('main-content')
    expect(mainEl?.closest('[inert]')).not.toBeNull()

    const closeBtn = screen.getByRole('button', { name: 'Close navigation menu' })
    expect(closeBtn).toHaveFocus()

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
    expect(mainEl?.closest('[inert]')).toBeNull()
    expect(openBtn).toHaveFocus()
  })

  it('traps Tab and Shift+Tab focus inside open mobile navigation drawer', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }))

    const dialog = screen.getByRole('dialog', { name: 'Navigation menu' })
    const closeBtn = screen.getByRole('button', { name: 'Close navigation menu' })
    const analyticsLink = dialog.querySelector('a[href="#main-content"]') as HTMLElement
    expect(analyticsLink).toBeTruthy()

    // Simulate elements having layout in jsdom so offsetParent !== null check passes
    Object.defineProperty(closeBtn, 'offsetParent', { value: dialog, configurable: true })
    Object.defineProperty(analyticsLink, 'offsetParent', { value: dialog, configurable: true })

    // Shift+Tab on first focusable (closeBtn) wraps to last (analyticsLink)
    closeBtn.focus()
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
    expect(analyticsLink).toHaveFocus()

    // Tab on last focusable (analyticsLink) wraps to first (closeBtn)
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: false })
    expect(closeBtn).toHaveFocus()
  })

  it('closes mobile drawer and restores scroll when viewport transitions to desktop (>= 768px)', () => {
    let changeHandler: ((e: MediaQueryListEvent) => void) | null = null
    const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: (_event: string, cb: (e: MediaQueryListEvent) => void) => {
        changeHandler = cb
      },
      removeEventListener: vi.fn(),
    }))
    vi.stubGlobal('matchMedia', mockMatchMedia)

    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    expect(screen.getByRole('dialog', { name: 'Navigation menu' })).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('hidden')

    act(() => {
      changeHandler?.({ matches: true } as MediaQueryListEvent)
    })

    expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
  })

  it('restores body overflow if unmounted while mobile drawer is open', () => {
    const { unmount } = render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    expect(document.body.style.overflow).toBe('hidden')

    unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
