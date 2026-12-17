import { Calendar, Download, FlaskConical, Menu } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export interface TopBarProps {
  onOpenMobileNav: () => void
  mobileNavOpen: boolean
  mobileMenuButtonRef: React.RefObject<HTMLButtonElement | null>
}

export function TopBar({
  onOpenMobileNav,
  mobileNavOpen,
  mobileMenuButtonRef,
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
          <span className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
            Campaign Analytics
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

      {/* Reserved slots for future Layer 4 (Date Range) & Layer 6 (CSV Export).
          Disabled native buttons do not rely on hover/focus tooltips to convey status. */}
      <div className="flex items-center gap-2 shrink-0">
        <Button
          variant="outline"
          size="sm"
          disabled
          title="Date-range filter will be enabled in Layer 4"
          aria-label="Date range filter (planned for Layer 4)"
        >
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Date range</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled
          title="CSV export will be enabled in Layer 6"
          aria-label="Export CSV (planned for Layer 6)"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Export CSV</span>
        </Button>
      </div>
    </header>
  )
}
