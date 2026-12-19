import {
  AlertTriangle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Layers,
  Lightbulb,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Separator } from '@/components/ui/Separator'
import { cn } from '@/lib/utils'

export interface SidebarProps {
  collapsed?: boolean
  onToggleCollapse?: () => void
  className?: string
}

export function Sidebar({
  collapsed = false,
  onToggleCollapse,
  className,
}: SidebarProps) {
  return (
    <aside
      aria-label="Primary sidebar"
      className={cn(
        'flex h-full flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-[width] duration-150',
        collapsed ? 'w-16' : 'w-60',
        className,
      )}
    >
      {/* Project Identity */}
      <div className="flex h-14 items-center justify-between gap-2 px-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-accent)] text-white"
            aria-hidden="true"
          >
            <BarChart3 className="h-4 w-4" />
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">
                Ampliflow Concept
              </p>
              <p className="truncate text-[11px] text-[var(--color-text-muted)]">
                Actionable Analytics
              </p>
            </div>
          ) : null}
        </div>

        {onToggleCollapse ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className="h-7 w-7 shrink-0"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        ) : null}
      </div>

      <Separator />

      {/* Navigation */}
      <nav aria-label="Workspace navigation" className="flex-1 space-y-1 p-2.5">
        {!collapsed ? (
          <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
            Workspace
          </p>
        ) : null}

        <a
          href="#main-content"
          aria-current="page"
          className={cn(
            'flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium',
            'bg-[var(--color-accent-subtle)] text-[var(--color-accent-text)]',
            collapsed && 'justify-center px-0',
          )}
          title={collapsed ? 'Campaign Analytics' : undefined}
        >
          <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed ? <span>Analytics</span> : null}
        </a>

        <a
          href="#needs-attention"
          className={cn(
            'flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]',
            collapsed && 'justify-center px-0',
          )}
          title={collapsed ? 'Needs Attention' : undefined}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed ? <span>Needs Attention</span> : null}
        </a>

        <a
          href="#smart-insights"
          className={cn(
            'flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]',
            collapsed && 'justify-center px-0',
          )}
          title={collapsed ? 'Smart Insights' : undefined}
        >
          <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed ? <span>Smart Insights</span> : null}
        </a>

        <a
          href="#campaigns"
          className={cn(
            'flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]',
            collapsed && 'justify-center px-0',
          )}
          title={collapsed ? 'Campaigns' : undefined}
        >
          <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed ? <span>Campaigns</span> : null}
        </a>
      </nav>

      {/* Demo Workspace Disclosure */}
      <div className="p-3">
        <Separator className="mb-3" />
        {collapsed ? (
          <div
            className="flex justify-center"
            title="Unofficial Concept — Simulated Demo Data"
          >
            <FlaskConical
              className="h-4 w-4 text-[var(--color-accent)]"
              aria-label="Simulated demo workspace"
            />
          </div>
        ) : (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-2.5">
            <div className="flex items-center gap-1.5">
              <FlaskConical
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-[var(--color-text-primary)]">
                Demo Workspace
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[var(--color-text-muted)]">
              Unofficial concept using simulated data. Not affiliated with Ampliflow.
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}
