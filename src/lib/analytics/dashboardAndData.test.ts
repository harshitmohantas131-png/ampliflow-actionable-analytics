import { describe, expect, it } from 'vitest'
import { generateMockCampaigns, MOCK_CAMPAIGNS } from '@/data/mockCampaigns'
import {
  DATASET_HISTORY_DAYS,
  DATASET_REFERENCE_DATE,
  getDashboardAnalytics,
  SUPPORTED_DATE_RANGES,
} from './index'

describe('mockCampaigns data integrity & dashboard view model', () => {
  it('contains at least 6 deterministic campaigns across 180-day horizon', () => {
    expect(MOCK_CAMPAIGNS.length).toBeGreaterThanOrEqual(6)

    const ids = new Set(MOCK_CAMPAIGNS.map((c) => c.id))
    expect(ids.size).toBe(MOCK_CAMPAIGNS.length)

    const statuses = new Set(MOCK_CAMPAIGNS.map((c) => c.status))
    expect(statuses.has('active')).toBe(true)
    expect(statuses.has('paused')).toBe(true)
    expect(statuses.has('completed')).toBe(true)

    // Reproducibility check
    expect(generateMockCampaigns()).toEqual(MOCK_CAMPAIGNS)
  })

  it('enforces non-negative integers, no duplicate dates, and funnel invariants on every record', () => {
    for (const campaign of MOCK_CAMPAIGNS) {
      expect(campaign.dailyRecords.length).toBeLessThanOrEqual(DATASET_HISTORY_DAYS)
      const seenDates = new Set<string>()

      for (const record of campaign.dailyRecords) {
        expect(seenDates.has(record.date)).toBe(false)
        seenDates.add(record.date)
        expect(record.date >= campaign.startDate).toBe(true)
        expect(record.date <= DATASET_REFERENCE_DATE).toBe(true)

        const { invitationsSent, acceptedInvitations, repliedProspects, meetingsBooked } =
          record.flow
        expect(Number.isInteger(invitationsSent)).toBe(true)
        expect(Number.isInteger(acceptedInvitations)).toBe(true)
        expect(Number.isInteger(repliedProspects)).toBe(true)
        expect(Number.isInteger(meetingsBooked)).toBe(true)

        expect(meetingsBooked).toBeGreaterThanOrEqual(0)
        expect(meetingsBooked).toBeLessThanOrEqual(repliedProspects)
        expect(repliedProspects).toBeLessThanOrEqual(acceptedInvitations)
        expect(acceptedInvitations).toBeLessThanOrEqual(invitationsSent)

        if (record.snapshots.pendingInvitations !== null) {
          expect(record.snapshots.pendingInvitations).toBeGreaterThanOrEqual(0)
        }
        if (record.snapshots.unreadReplies !== null) {
          expect(record.snapshots.unreadReplies).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })

  it.each(SUPPORTED_DATE_RANGES)(
    'reconciles portfolio totals, funnel, and time-series for %dd range',
    (days) => {
      const dashboard = getDashboardAnalytics(MOCK_CAMPAIGNS, days)

      expect(dashboard.timeSeries).toHaveLength(days)
      expect(dashboard.funnel[0].count).toBe(dashboard.portfolio.currentTotals.invitationsSent)
      expect(dashboard.funnel[1].count).toBe(dashboard.portfolio.currentTotals.acceptedInvitations)
      expect(dashboard.funnel[2].count).toBe(dashboard.portfolio.currentTotals.repliedProspects)
      expect(dashboard.funnel[3].count).toBe(dashboard.portfolio.currentTotals.meetingsBooked)

      const seriesSent = dashboard.timeSeries.reduce((acc, p) => acc + p.invitationsSent, 0)
      expect(seriesSent).toBe(dashboard.portfolio.currentTotals.invitationsSent)

      const campaignSumSent = dashboard.campaigns.reduce(
        (acc, c) => acc + c.currentTotals.invitationsSent,
        0,
      )
      expect(campaignSumSent).toBe(dashboard.portfolio.currentTotals.invitationsSent)
    },
  )

  it('demonstrates the 6 intended campaign scenarios in the 30-day window', () => {
    const d30 = getDashboardAnalytics(MOCK_CAMPAIGNS, 30)
    const byId = new Map(d30.campaigns.map((c) => [c.id, c]))

    // 1. SaaS Founders Outreach: strong performance
    const founders = byId.get('saas-founders-outreach')!
    expect(founders.currentRates.acceptanceRate!).toBeGreaterThan(0.38)
    expect(founders.currentRates.postAcceptanceReplyRate!).toBeGreaterThan(0.22)

    // 2. B2B Sales Leaders: improving performance
    const sales = byId.get('b2b-sales-leaders')!
    expect(sales.rateComparisons.acceptanceRate.status).toBe('calculable')
    if (sales.rateComparisons.acceptanceRate.status === 'calculable') {
      expect(sales.rateComparisons.acceptanceRate.percentagePointChange).toBeGreaterThan(3)
    }

    // 3. Recruiter Outreach: declining reply rate (>= 3 pp drop)
    const recruiter = byId.get('recruiter-outreach')!
    expect(recruiter.rateComparisons.overallReplyRate.status).toBe('calculable')
    if (recruiter.rateComparisons.overallReplyRate.status === 'calculable') {
      expect(recruiter.rateComparisons.overallReplyRate.percentagePointChange).toBeLessThanOrEqual(
        -3,
      )
    }

    // 4. Agency Partnerships: healthy acceptance (>= 30%) but relatively low post-accept replies (< 18%)
    const agency = byId.get('agency-partnerships')!
    expect(agency.currentRates.acceptanceRate!).toBeGreaterThanOrEqual(0.3)
    expect(agency.currentRates.postAcceptanceReplyRate!).toBeLessThan(0.18)

    // 5. Enterprise Decision Makers: completed, lower volume
    const enterprise = byId.get('enterprise-decision-makers')!
    expect(enterprise.status).toBe('completed')
    expect(enterprise.currentTotals.invitationsSent).toBeLessThan(120)

    // 6. Startup Networking: paused with unread replies
    const startup = byId.get('startup-networking')!
    expect(startup.status).toBe('paused')
    expect(startup.snapshots.unreadReplies.value!).toBeGreaterThanOrEqual(5)
  })
})

