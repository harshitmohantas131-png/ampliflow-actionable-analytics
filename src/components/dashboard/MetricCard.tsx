import { ArrowDownRight, ArrowUpRight, Info, Minus, Sparkles } from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { Tooltip } from '@/components/ui/Tooltip'
import type { FormattedDelta } from '@/lib/formatters'
import { cn } from '@/lib/utils'

export interface MetricCardProps {
  label: string
  value: string
  isUnavailable?: boolean
  delta: FormattedDelta
  comparisonContext: string
  definition: string
  /** Volume metrics (e.g., Invitations Sent) use neutral delta styling rather than implying "better". */
  neutralDelta?: boolean
  className?: string
}

function getDeltaPresentation(
  delta: FormattedDelta,
  neutralDelta: boolean,
): { variant: BadgeVariant; icon: typeof ArrowUpRight } {
  if (delta.direction === 'unavailable' || delta.direction === 'flat') {
    return { variant: 'neutral', icon: Minus }
  }
  if (delta.direction === 'new') {
    return { variant: 'info', icon: Sparkles }
  }
  if (neutralDelta) {
    return {
      variant: 'neutral',
      icon: delta.direction === 'up' ? ArrowUpRight : ArrowDownRight,
    }
  }
  return delta.direction === 'up'
    ? { variant: 'success', icon: ArrowUpRight }
    : { variant: 'critical', icon: ArrowDownRight }
}

export function MetricCard({
  label,
  value,
  isUnavailable = false,
  delta,
  comparisonContext,
  definition,
  neutralDelta = false,
  className,
}: MetricCardProps) {
  const { variant, icon: DeltaIcon } = getDeltaPresentation(delta, neutralDelta)

  return (
    <Card className={cn('min-w-0', className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-[var(--color-text-secondary)]">
            {label}
          </span>
          <Tooltip content={definition}>
            <button
              type="button"
              aria-label={`Definition for ${label}`}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </Tooltip>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span
            className={cn(
              'text-2xl font-semibold tracking-tight tabular-nums',
              isUnavailable
                ? 'text-[var(--color-text-muted)]'
                : 'text-[var(--color-text-primary)]',
            )}
            aria-label={isUnavailable ? `${label}: Unavailable` : undefined}
          >
            {value}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Badge variant={variant} icon={<DeltaIcon className="h-3 w-3" />}>
            <span className="tabular-nums">{delta.text}</span>
          </Badge>
          <span className="text-[11px] text-[var(--color-text-muted)]">{comparisonContext}</span>
        </div>
      </CardContent>
    </Card>
  )
}

