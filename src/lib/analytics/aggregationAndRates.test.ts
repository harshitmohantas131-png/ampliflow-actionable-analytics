import { describe, expect, it } from 'vitest'
import { aggregateCampaignFlow, aggregatePortfolioFlow, EMPTY_FLOW_TOTALS } from './aggregation'
import { computeMetricRates } from './rates'
import type { Campaign, DailyCampaignActivity, DateInterval } from './types'

function makeRecord(
  date: string,
  invitationsSent: number,
  acceptedInvitations: number,
  repliedProspects: number,
  meetingsBooked: number,
): DailyCampaignActivity {
  return {
    date,
    flow: { invitationsSent, acceptedInvitations, repliedProspects, meetingsBooked },
    snapshots: { pendingInvitations: 10, unreadReplies: 1 },
  }
}

describe('aggregation and weighted rates', () => {
  const interval: DateInterval = { startDate: '2026-12-11', endDate: '2026-12-17', days: 7 }

  it('aggregates campaign records inside interval and ignores out-of-range records', () => {
    const records = [
      makeRecord('2026-12-10', 50, 20, 5, 1), // outside
      makeRecord('2026-12-11', 20, 10, 4, 1), // inside
      makeRecord('2026-12-15', 30, 15, 6, 2), // inside (missing 12,13,14,16,17)
      makeRecord('2026-12-18', 40, 20, 8, 3), // outside
    ]
    const snapshotBefore = JSON.stringify(records)

    const totals = aggregateCampaignFlow(records, interval)
    expect(totals).toEqual({
      invitationsSent: 50,
      acceptedInvitations: 25,
      repliedProspects: 10,
      meetingsBooked: 3,
    })
    // Input must never be mutated
    expect(JSON.stringify(records)).toBe(snapshotBefore)
  })

  it('computes weighted portfolio acceptance rate (32% example, not unweighted 40% average)', () => {
    const campaigns: Campaign[] = [
      {
        id: 'camp-a',
        name: 'Campaign A',
        targetPersona: 'Founders',
        status: 'active',
        startDate: '2026-12-01',
        dailyCap: 100,
        dailyRecords: [makeRecord('2026-12-12', 100, 50, 10, 2)],
      },
      {
        id: 'camp-b',
        name: 'Campaign B',
        targetPersona: 'Sales',
        status: 'active',
        startDate: '2026-12-01',
        dailyCap: 900,
        dailyRecords: [makeRecord('2026-12-13', 900, 270, 54, 9)],
      },
    ]

    const portfolioTotals = aggregatePortfolioFlow(campaigns, interval)
    expect(portfolioTotals.invitationsSent).toBe(1000)
    expect(portfolioTotals.acceptedInvitations).toBe(320)

    const rates = computeMetricRates(portfolioTotals)
    expect(rates.acceptanceRate).toBeCloseTo(0.32, 10)
    expect(rates.overallReplyRate).toBeCloseTo(0.064, 10)
    expect(rates.postAcceptanceReplyRate).toBeCloseTo(0.2, 10)
    expect(rates.meetingConversionRate).toBeCloseTo(11 / 64, 10)
  })

  it('distinguishes genuine 0% rate from undefined (null) zero-denominator rate', () => {
    const genuineZero = computeMetricRates({
      invitationsSent: 40,
      acceptedInvitations: 0,
      repliedProspects: 0,
      meetingsBooked: 0,
    })
    expect(genuineZero.acceptanceRate).toBe(0)
    expect(genuineZero.overallReplyRate).toBe(0)
    expect(genuineZero.postAcceptanceReplyRate).toBeNull()
    expect(genuineZero.meetingConversionRate).toBeNull()

    const emptyRates = computeMetricRates(EMPTY_FLOW_TOTALS)
    expect(emptyRates).toEqual({
      acceptanceRate: null,
      overallReplyRate: null,
      postAcceptanceReplyRate: null,
      meetingConversionRate: null,
    })
  })

  it('handles empty campaign dataset safely', () => {
    expect(aggregatePortfolioFlow([], interval)).toEqual(EMPTY_FLOW_TOTALS)
  })
})

