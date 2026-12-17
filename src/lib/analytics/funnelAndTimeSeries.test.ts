import { describe, expect, it } from 'vitest'
import { EMPTY_FLOW_TOTALS } from './aggregation'
import { getDateWindows } from './dateRange'
import { buildConversionFunnel } from './funnel'
import { buildPortfolioTimeSeries } from './timeSeries'
import type { Campaign } from './types'

describe('conversion funnel and time series', () => {
  it('computes accurate 4-stage funnel counts, conversions, and drop-offs', () => {
    const funnel = buildConversionFunnel({
      invitationsSent: 200,
      acceptedInvitations: 80,
      repliedProspects: 20,
      meetingsBooked: 5,
    })

    expect(funnel).toHaveLength(4)
    expect(funnel[0]).toMatchObject({
      key: 'invitationsSent',
      count: 200,
      conversionFromPrevious: 1,
      dropOffCount: 0,
      overallConversion: 1,
    })
    expect(funnel[1]).toMatchObject({
      key: 'acceptedInvitations',
      count: 80,
      conversionFromPrevious: 0.4,
      dropOffCount: 120,
      dropOffRate: 0.6,
      overallConversion: 0.4,
    })
    expect(funnel[2]).toMatchObject({
      key: 'repliedProspects',
      count: 20,
      conversionFromPrevious: 0.25,
      dropOffCount: 60,
      dropOffRate: 0.75,
      overallConversion: 0.1,
    })
    expect(funnel[3]).toMatchObject({
      key: 'meetingsBooked',
      count: 5,
      conversionFromPrevious: 0.25,
      dropOffCount: 15,
      dropOffRate: 0.75,
      overallConversion: 0.025,
    })
  })

  it('handles zero-volume funnel without NaN or Infinity', () => {
    const funnel = buildConversionFunnel(EMPTY_FLOW_TOTALS)
    for (const stage of funnel) {
      expect(stage.count).toBe(0)
      expect(stage.conversionFromPrevious).toBeNull()
      expect(stage.overallConversion).toBeNull()
    }
  })

  it('builds chronological daily series with exact N days and zero-filled missing days', () => {
    const campaign: Campaign = {
      id: 'c1',
      name: 'Test',
      targetPersona: 'Founders',
      status: 'active',
      startDate: '2026-12-01',
      dailyCap: 20,
      dailyRecords: [
        {
          date: '2026-12-12',
          flow: { invitationsSent: 10, acceptedInvitations: 4, repliedProspects: 2, meetingsBooked: 1 },
          snapshots: { pendingInvitations: 5, unreadReplies: 1 },
        },
        {
          date: '2026-12-16',
          flow: { invitationsSent: 15, acceptedInvitations: 6, repliedProspects: 3, meetingsBooked: 1 },
          snapshots: { pendingInvitations: 8, unreadReplies: 2 },
        },
      ],
    }

    const windows = getDateWindows('2026-12-17', 7)
    const series = buildPortfolioTimeSeries([campaign], windows.current)

    expect(series).toHaveLength(7)
    expect(series[0].date).toBe('2026-12-11')
    expect(series[6].date).toBe('2026-12-17')
    expect(series[0].invitationsSent).toBe(0) // missing day normalized to 0
    expect(series[1].invitationsSent).toBe(10)

    const sumSent = series.reduce((acc, p) => acc + p.invitationsSent, 0)
    expect(sumSent).toBe(25)
  })
})

