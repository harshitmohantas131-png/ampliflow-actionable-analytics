import { describe, expect, it } from 'vitest'
import { aggregatePortfolioSnapshots, getCampaignSnapshots } from './snapshots'
import type { Campaign, DailyCampaignActivity } from './types'

function makeSnapshotRecord(
  date: string,
  pendingInvitations: number | null,
  unreadReplies: number | null,
): DailyCampaignActivity {
  return {
    date,
    flow: { invitationsSent: 0, acceptedInvitations: 0, repliedProspects: 0, meetingsBooked: 0 },
    snapshots: { pendingInvitations, unreadReplies },
  }
}

describe('snapshot aggregation', () => {
  it('selects exact period-end observation and never sums across days', () => {
    const records = [
      makeSnapshotRecord('2026-12-15', 100, 4),
      makeSnapshotRecord('2026-12-16', 110, 5),
      makeSnapshotRecord('2026-12-17', 120, 6),
    ]
    const result = getCampaignSnapshots(records, '2026-12-17')
    expect(result.pendingInvitations).toEqual({
      value: 120,
      observationDate: '2026-12-17',
      isAvailable: true,
    })
    expect(result.unreadReplies).toEqual({
      value: 6,
      observationDate: '2026-12-17',
      isAvailable: true,
    })
  })

  it('falls back to latest eligible observation before periodEndDate and excludes future records', () => {
    const records = [
      makeSnapshotRecord('2026-12-10', 80, 2),
      makeSnapshotRecord('2026-12-14', 95, 3),
      makeSnapshotRecord('2026-12-20', 999, 99), // future relative to 2026-12-17
    ]
    const result = getCampaignSnapshots(records, '2026-12-17')
    expect(result.pendingInvitations).toEqual({
      value: 95,
      observationDate: '2026-12-14',
      isAvailable: true,
    })
  })

  it('returns unavailable when only future observations or no observations exist', () => {
    const futureOnly = [makeSnapshotRecord('2026-12-18', 50, 2)]
    expect(getCampaignSnapshots(futureOnly, '2026-12-17').pendingInvitations).toEqual({
      value: null,
      observationDate: null,
      isAvailable: false,
    })
    expect(getCampaignSnapshots([], '2026-12-17').unreadReplies.isAvailable).toBe(false)
  })

  it('distinguishes genuine zero snapshot from missing snapshot', () => {
    const records = [makeSnapshotRecord('2026-12-17', 0, null)]
    const result = getCampaignSnapshots(records, '2026-12-17')
    expect(result.pendingInvitations).toEqual({
      value: 0,
      observationDate: '2026-12-17',
      isAvailable: true,
    })
    expect(result.unreadReplies).toEqual({
      value: null,
      observationDate: null,
      isAvailable: false,
    })
  })

  it('exposes partial portfolio snapshot coverage metadata', () => {
    const campaigns: Campaign[] = [
      {
        id: 'c1',
        name: 'C1',
        targetPersona: 'Founders',
        status: 'active',
        startDate: '2026-12-01',
        dailyCap: 20,
        dailyRecords: [makeSnapshotRecord('2026-12-17', 45, 3)],
      },
      {
        id: 'c2',
        name: 'C2',
        targetPersona: 'Sales',
        status: 'paused',
        startDate: '2026-12-01',
        dailyCap: 20,
        dailyRecords: [makeSnapshotRecord('2026-12-18', 90, 5)], // future only
      },
    ]

    const portfolio = aggregatePortfolioSnapshots(campaigns, '2026-12-17')
    expect(portfolio.pendingInvitations).toEqual({
      total: 45,
      availableCampaigns: 1,
      totalCampaigns: 2,
      isComplete: false,
    })
    expect(portfolio.unreadReplies).toEqual({
      total: 3,
      availableCampaigns: 1,
      totalCampaigns: 2,
      isComplete: false,
    })
  })
})

