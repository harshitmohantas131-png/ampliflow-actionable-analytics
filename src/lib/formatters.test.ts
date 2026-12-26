import { describe, expect, it } from 'vitest'
import {
  formatCount,
  formatCountComparison,
  formatRateComparison,
  formatRatePercent,
  formatUtcDateFull,
  formatUtcInterval,
} from './formatters'

describe('formatters', () => {
  it('formats counts with thousands separators', () => {
    expect(formatCount(0)).toBe('0')
    expect(formatCount(2750)).toBe('2,750')
  })

  it('formats normalized rates and guards against null and -0.0%', () => {
    expect(formatRatePercent(null)).toBe('—')
    expect(formatRatePercent(0)).toBe('0.0%')
    expect(formatRatePercent(-0.00001)).toBe('0.0%')
    expect(formatRatePercent(0.38109)).toBe('38.1%')
  })

  it('formats count comparisons for all discriminated union states', () => {
    expect(
      formatCountComparison({
        status: 'calculable',
        current: 120,
        previous: 100,
        absoluteChange: 20,
        percentageChange: 20,
      }),
    ).toEqual({ text: '+20.0%', direction: 'up' })

    expect(
      formatCountComparison({
        status: 'new_activity',
        current: 15,
        previous: 0,
        absoluteChange: 15,
        percentageChange: null,
      }),
    ).toEqual({ text: 'New', direction: 'new' })

    expect(
      formatCountComparison({
        status: 'no_activity',
        current: 0,
        previous: 0,
        absoluteChange: 0,
        percentageChange: null,
      }),
    ).toEqual({ text: 'No activity', direction: 'flat' })
  })

  it('formats rate comparisons in percentage points (pp) and unavailable state', () => {
    expect(
      formatRateComparison({
        status: 'calculable',
        current: 0.34,
        previous: 0.3,
        percentagePointChange: 4,
      }),
    ).toEqual({ text: '+4.0 pp', direction: 'up' })

    expect(
      formatRateComparison({
        status: 'unavailable',
        current: null,
        previous: 0.3,
        percentagePointChange: null,
      }),
    ).toEqual({ text: 'Unavailable', direction: 'unavailable' })
  })

  it('formats UTC dates and intervals cleanly', () => {
    expect(formatUtcDateFull('2026-12-17')).toBe('Dec 17, 2026')
    expect(
      formatUtcInterval({ startDate: '2026-11-18', endDate: '2026-12-17', days: 30 }),
    ).toBe('Nov 18 to Dec 17, 2026')
  })
})

