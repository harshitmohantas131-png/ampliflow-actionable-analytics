import { parseUtcDate } from '@/lib/analytics'
import type { CountComparison, DateInterval, RateComparison, UtcDateString } from '@/lib/analytics'

const SHORT_MONTH_DAY_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const FULL_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

/** Formats integer counts with thousands separators. */
export function formatCount(value: number): string {
  return Math.round(value).toLocaleString('en-US')
}

/** Normalizes signed zero (-0.0) to 0 before fixed-decimal formatting. */
function cleanSignedZero(value: number, decimals: number): number {
  const threshold = 0.5 * Math.pow(10, -decimals)
  return Math.abs(value) < threshold ? 0 : value
}

/**
 * Formats a normalized rate [0, 1] as a percentage with 1 decimal place.
 * Returns an em dash ('—') when the rate is null (unavailable).
 */
export function formatRatePercent(rate: number | null, decimals = 1): string {
  if (rate === null) {
    return '—'
  }
  const pct = cleanSignedZero(rate * 100, decimals)
  return `${pct.toFixed(decimals)}%`
}

export interface FormattedDelta {
  text: string
  direction: 'up' | 'down' | 'flat' | 'new' | 'unavailable'
}

/** Formats a CountComparison into a consistent percentage or baseline state label. */
export function formatCountComparison(comparison: CountComparison): FormattedDelta {
  if (comparison.status === 'new_activity') {
    return { text: 'New', direction: 'new' }
  }
  if (comparison.status === 'no_activity') {
    return { text: 'No activity', direction: 'flat' }
  }

  const pct = cleanSignedZero(comparison.percentageChange, 1)
  if (pct === 0) {
    return { text: '0.0%', direction: 'flat' }
  }
  const sign = pct > 0 ? '+' : ''
  return {
    text: `${sign}${pct.toFixed(1)}%`,
    direction: pct > 0 ? 'up' : 'down',
  }
}

/** Formats a RateComparison into percentage-point (pp) change or Unavailable. */
export function formatRateComparison(comparison: RateComparison): FormattedDelta {
  if (comparison.status === 'unavailable') {
    return { text: 'Unavailable', direction: 'unavailable' }
  }

  const pp = cleanSignedZero(comparison.percentagePointChange, 1)
  if (pp === 0) {
    return { text: '0.0 pp', direction: 'flat' }
  }
  const sign = pp > 0 ? '+' : ''
  return {
    text: `${sign}${pp.toFixed(1)} pp`,
    direction: pp > 0 ? 'up' : 'down',
  }
}

/** Formats a YYYY-MM-DD UTC date as e.g. "Dec 17, 2026". */
export function formatUtcDateFull(dateStr: UtcDateString): string {
  return FULL_DATE_FORMATTER.format(parseUtcDate(dateStr))
}

/** Formats a YYYY-MM-DD UTC date as e.g. "Dec 17" for chart ticks. */
export function formatUtcDateShort(dateStr: UtcDateString): string {
  return SHORT_MONTH_DAY_FORMATTER.format(parseUtcDate(dateStr))
}

/** Formats a UTC DateInterval as e.g. "Nov 18 to Dec 17, 2026". */
export function formatUtcInterval(interval: DateInterval): string {
  const start = parseUtcDate(interval.startDate)
  const end = parseUtcDate(interval.endDate)
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear()

  if (sameYear) {
    return `${SHORT_MONTH_DAY_FORMATTER.format(start)} to ${FULL_DATE_FORMATTER.format(end)}`
  }
  return `${FULL_DATE_FORMATTER.format(start)} to ${FULL_DATE_FORMATTER.format(end)}`
}

