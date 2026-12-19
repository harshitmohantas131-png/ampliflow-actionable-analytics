import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'

export interface AppShellProps {
  children: ReactNode
  dateRangeControl?: ReactNode
  externalModalOpen?: boolean
}

export function AppShell({
  children,
  dateRangeControl,
  externalModalOpen = false,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null)

  // Close mobile drawer automatically when transitioning to tablet/desktop (>= 768px)
  useEffect(() => {
    if (!mobileNavOpen || typeof window.matchMedia !== 'function') return

    const mediaQuery = window.matchMedia('(min-width: 768px)')
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileNavOpen(false)
      }
    }

    mediaQuery.addEventListener('change', handleViewportChange)
    return () => mediaQuery.removeEventListener('change', handleViewportChange)
  }, [mobileNavOpen])

  return (
    <div className="flex min-h-screen w-full bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      {/* Skip to main content for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-[var(--color-accent)] focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Background shell wrapper: marked inert while any modal drawer is open */}
      <div
        className="flex min-h-screen w-full min-w-0"
        inert={mobileNavOpen || externalModalOpen || undefined}
      >
        {/* Desktop & Tablet Sidebar */}
        <div className="hidden md:block shrink-0">
          <div className="sticky top-0 h-screen">
            <Sidebar
              collapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            />
          </div>
        </div>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            onOpenMobileNav={() => setMobileNavOpen(true)}
            mobileNavOpen={mobileNavOpen}
            mobileMenuButtonRef={mobileMenuButtonRef}
            dateRangeControl={dateRangeControl}
          />

          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-8 focus:outline-none"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <MobileNavDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        returnFocusRef={mobileMenuButtonRef}
      />
    </div>
  )
}
