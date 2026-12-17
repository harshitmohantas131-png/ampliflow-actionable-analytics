import type { DateInterval, DateRangeDays, DateWindows, UtcDateString } from './types'

const UTC_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/
const MS_PER_UTC_DAY = 86_400_000

/**
 * Parses and validates a strict YYYY-MM-DD UTC calendar date string.
 * Throws an Error on malformed or non-existent calendar dates (e.g., 2026-02-30).
 */
export function parseUtcDate(dateStr: UtcDateString): Date {
  const match = UTC_DATE_REGEX.exec(dateStr)
  if (!match) {
    throw new Error(`Invalid UTC date format "${dateStr}". Expected YYYY-MM-DD.`)
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utcMs = Date.UTC(year, month - 1, day)
  const parsed = new Date(utcMs)

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent UTC calendar date "${dateStr}".`)
  }

  return parsed
}

/** Formats a Date object as a YYYY-MM-DD UTC calendar date string. */
export function formatUtcDate(date: Date): UtcDateString {
  if (Number.isNaN(date.getTime())) {
    throw new Error('Cannot format invalid Date.')
  }
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Shifts a YYYY-MM-DD UTC calendar date by deltaDays (positive or negative). */
export function shiftUtcDate(dateStr: UtcDateString, deltaDays: number): UtcDateString {
  if (!Number.isInteger(deltaDays)) {
    throw new Error(`deltaDays must be an integer, received ${deltaDays}.`)
  }
  const base = parseUtcDate(dateStr)
  return formatUtcDate(new Date(base.getTime() + deltaDays * MS_PER_UTC_DAY))
}

/**
 * Computes non-overlapping, inclusive UTC current and previous date intervals
 * anchored to referenceDate (D_max).
 */
export function getDateWindows(
  referenceDate: UtcDateString,
  dateRange: DateRangeDays,
): DateWindows {
  parseUtcDate(referenceDate)

  const currentEnd = referenceDate
  const currentStart = shiftUtcDate(referenceDate, -(dateRange - 1))

  const previousEnd = shiftUtcDate(referenceDate, -dateRange)
  const previousStart = shiftUtcDate(referenceDate, -(2 * dateRange - 1))

  return {
    dateRange,
    referenceDate,
    current: {
      startDate: currentStart,
      endDate: currentEnd,
      days: dateRange,
    },
    previous: {
      startDate: previousStart,
      endDate: previousEnd,
      days: dateRange,
    },
  }
}

/** Returns chronologically ordered YYYY-MM-DD UTC dates for an inclusive interval. */
export function enumerateUtcDates(interval: DateInterval): readonly UtcDateString[] {
  const start = parseUtcDate(interval.startDate)
  const end = parseUtcDate(interval.endDate)

  if (start.getTime() > end.getTime()) {
    throw new Error(
      `Invalid interval: startDate "${interval.startDate}" is after endDate "${interval.endDate}".`,
    )
  }

  const dates: UtcDateString[] = []
  let cursorMs = start.getTime()
  const endMs = end.getTime()

  while (cursorMs <= endMs) {
    dates.push(formatUtcDate(new Date(cursorMs)))
    cursorMs += MS_PER_UTC_DAY
  }

  return dates
}

/** Checks whether a valid YYYY-MM-DD date falls within an inclusive DateInterval. */
export function isDateInInterval(date: UtcDateString, interval: DateInterval): boolean {
  parseUtcDate(date)
  return date >= interval.startDate && date <= interval.endDate
}

