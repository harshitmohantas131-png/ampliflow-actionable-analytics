import { describe, expect, it } from 'vitest'
import {
  enumerateUtcDates,
  getDateWindows,
  isDateInInterval,
  parseUtcDate,
  shiftUtcDate,
} from './dateRange'

describe('dateRange UTC utilities', () => {
  it('computes exact non-overlapping 7d, 30d, and 90d windows', () => {
    const w7 = getDateWindows('2026-12-17', 7)
    expect(w7.current).toEqual({ startDate: '2026-12-11', endDate: '2026-12-17', days: 7 })
    expect(w7.previous).toEqual({ startDate: '2026-12-04', endDate: '2026-12-10', days: 7 })
    expect(enumerateUtcDates(w7.current)).toHaveLength(7)
    expect(enumerateUtcDates(w7.previous)).toHaveLength(7)

    const w30 = getDateWindows('2026-12-17', 30)
    expect(w30.current).toEqual({ startDate: '2026-11-18', endDate: '2026-12-17', days: 30 })
    expect(w30.previous).toEqual({ startDate: '2026-10-19', endDate: '2026-11-17', days: 30 })
    expect(enumerateUtcDates(w30.current)).toHaveLength(30)
    expect(enumerateUtcDates(w30.previous)).toHaveLength(30)

    const w90 = getDateWindows('2026-12-17', 90)
    expect(w90.current).toEqual({ startDate: '2026-09-19', endDate: '2026-12-17', days: 90 })
    expect(w90.previous).toEqual({ startDate: '2026-06-21', endDate: '2026-09-18', days: 90 })
    expect(enumerateUtcDates(w90.current)).toHaveLength(90)
    expect(enumerateUtcDates(w90.previous)).toHaveLength(90)
  })

  it('handles leap-year (2024-02-29), month-end, and year-end boundaries in UTC', () => {
    expect(shiftUtcDate('2024-03-01', -1)).toBe('2024-02-29')
    expect(shiftUtcDate('2024-02-29', 1)).toBe('2024-03-01')
    expect(shiftUtcDate('2026-03-01', -1)).toBe('2026-02-28')
    expect(shiftUtcDate('2026-01-01', -1)).toBe('2025-12-31')

    const leapWindow = getDateWindows('2024-03-05', 7)
    expect(leapWindow.current).toEqual({ startDate: '2024-02-28', endDate: '2024-03-05', days: 7 })
    expect(leapWindow.previous).toEqual({ startDate: '2024-02-21', endDate: '2024-02-27', days: 7 })
  })

  it('rejects malformed or non-existent calendar dates', () => {
    expect(() => parseUtcDate('2026-02-30')).toThrow()
    expect(() => parseUtcDate('2026-13-01')).toThrow()
    expect(() => parseUtcDate('17-12-2026')).toThrow()
  })

  it('checks inclusive interval membership', () => {
    const interval = { startDate: '2026-12-11', endDate: '2026-12-17', days: 7 }
    expect(isDateInInterval('2026-12-11', interval)).toBe(true)
    expect(isDateInInterval('2026-12-17', interval)).toBe(true)
    expect(isDateInInterval('2026-12-10', interval)).toBe(false)
    expect(isDateInInterval('2026-12-18', interval)).toBe(false)
  })
})

