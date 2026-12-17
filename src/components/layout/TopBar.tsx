import type { ReactNode } from 'react'
import { FlaskConical, Menu } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export interface TopBarProps {
  onOpenMobileNav: () => void
  mobileNavOpen: boolean
  mobileMenuButtonRef: React.RefObject<HTMLButtonElement | null>
  dateRangeControl?: ReactNode
}

export function TopBar({
  onOpenMobileNav,
  mobileNavOpen,
  mobileMenuButtonRef,
  dateRangeControl,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          ref={mobileMenuButtonRef}
          variant="outline"
          size="icon"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          aria-expanded={mobileNavOpen}
          aria-controls="mobile-navigation-drawer"
          className="md:hidden shrink-0"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate text-xs font-medium text-[var(--color-text-secondary)]">
            Outreach Workspace
          </span>
          <Badge
            variant="neutral"
            icon={<FlaskConical className="h-3 w-3" />}
            className="hidden sm:inline-flex"
          >
            Unofficial Concept • Demo Data
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">{dateRangeControl}</div>
    </header>
  )
}
