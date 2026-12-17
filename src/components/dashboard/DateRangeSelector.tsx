import { Calendar } from 'lucide-react'
import { SUPPORTED_DATE_RANGES, type DateRangeDays } from '@/lib/analytics'
import { cn } from '@/lib/utils'

export interface DateRangeSelectorProps {
  value: DateRangeDays
  onChange: (range: DateRangeDays) => void
  className?: string
}

const RANGE_LABELS: Record<DateRangeDays, { short: string; full: string }> = {
  7: { short: '7d', full: 'Last 7 days' },
  30: { short: '30d', full: 'Last 30 days' },
  90: { short: '90d', full: 'Last 90 days' },
}

export function DateRangeSelector({ value, onChange, className }: DateRangeSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Global date range"
      className={cn(
        'inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-0.5 shadow-[var(--shadow-xs)]',
        className,
      )}
    >
      <span className="hidden items-center pl-2 pr-1 text-[var(--color-text-muted)] sm:inline-flex" aria-hidden="true">
        <Calendar className="h-3.5 w-3.5" />
      </span>
      {SUPPORTED_DATE_RANGES.map((days) => {
        const active = value === days
        return (
          <button
            key={days}
            type="button"
            aria-pressed={active}
            aria-label={RANGE_LABELS[days].full}
            onClick={() => onChange(days)}
            className={cn(
              'h-7 rounded-[var(--radius-sm)] px-2.5 text-xs font-medium transition-colors duration-150 cursor-pointer select-none whitespace-nowrap',
              active
                ? 'bg-[var(--color-accent)] text-white shadow-[var(--shadow-xs)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]',
            )}
          >
            <span className="sm:hidden">{RANGE_LABELS[days].short}</span>
            <span className="hidden sm:inline">{RANGE_LABELS[days].full}</span>
          </button>
        )
      })}
    </div>
  )
}

