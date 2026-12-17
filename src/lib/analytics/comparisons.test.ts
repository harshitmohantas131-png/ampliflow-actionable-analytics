import { describe, expect, it } from 'vitest'
import { compareCounts, compareRates } from './comparisons'

describe('previous-period comparisons', () => {
  it.each([
    { current: 150, previous: 100, expectedPct: 50 },
    { current: 75, previous: 100, expectedPct: -25 },
    { current: 0, previous: 100, expectedPct: -100 },
  ])('calculates percentage change for current=$current, previous=$previous', ({
    current,
    previous,
    expectedPct,
  }) => {
    const result = compareCounts(current, previous)
    expect(result.status).toBe('calculable')
    if (result.status === 'calculable') {
      expect(result.percentageChange).toBeCloseTo(expectedPct, 10)
    }
  })

  it('returns typed new_activity and no_activity states for zero baselines', () => {
    const newAct = compareCounts(24, 0)
    expect(newAct).toEqual({
      status: 'new_activity',
      current: 24,
      previous: 0,
      absoluteChange: 24,
      percentageChange: null,
    })

    const noAct = compareCounts(0, 0)
    expect(noAct).toEqual({
      status: 'no_activity',
      current: 0,
      previous: 0,
      absoluteChange: 0,
      percentageChange: null,
    })
  })

  it('calculates percentage-point change for rates (0.30 -> 0.34 = +4 pp)', () => {
    const result = compareRates(0.34, 0.3)
    expect(result.status).toBe('calculable')
    if (result.status === 'calculable') {
      expect(result.percentagePointChange).toBeCloseTo(4, 10)
    }
  })

  it('returns unavailable when either rate is null', () => {
    expect(compareRates(null, 0.3).status).toBe('unavailable')
    expect(compareRates(0.3, null).status).toBe('unavailable')
    expect(compareRates(null, null).status).toBe('unavailable')
  })
})

