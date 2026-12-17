import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

export interface SectionPlaceholderProps {
  title: string
  description: string
  targetLayer: string
  icon?: ReactNode
  className?: string
  minHeightClass?: string
}

/**
 * Layer 2 structural placeholder representing a future analytics section.
 * Intentionally renders no simulated metrics until Layer 3+ is implemented.
 * NOTE: Temporary development placeholder — must be replaced by functional UI before final release.
 */
export function SectionPlaceholder({
  title,
  description,
  targetLayer,
  icon,
  className,
  minHeightClass = 'min-h-[140px]',
}: SectionPlaceholderProps) {
  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <CardHeader className="flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          {icon ? (
            <span className="text-[var(--color-text-muted)] shrink-0" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          <CardTitle className="break-words">{title}</CardTitle>
        </div>
        <Badge variant="neutral" className="shrink-0">{targetLayer}</Badge>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        <CardDescription>{description}</CardDescription>
        <div
          className={cn(
            'flex items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] px-4 py-6 text-center text-xs text-[var(--color-text-muted)]',
            minHeightClass,
          )}
        >
          Layout foundation ready — awaiting Layer 3 analytics engine
        </div>
      </CardContent>
    </Card>
  )
}

