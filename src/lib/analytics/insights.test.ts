import { describe, expect, it } from 'vitest'
import { getDashboardAnalytics } from './dashboard'
import { generateCampaignIntelligence } from './insights'
import type { Campaign, CampaignStatus } from './types'

function buildSimpleCampaign(params: {
  id: string
  name: string
  status?: CampaignStatus
  curr: { sent: number; accepted: number; replied: number; meetings: number }
  prev?: { sent: number; accepted: number; replied: number; meetings: number }
  pending?: number | null
  unread?: number | null
  obsDate?: string
}): Campaign {
  const prev = params.prev ?? { sent: 0, accepted: 0, replied: 0, meetings: 0 }
  const records = []

  if (prev.sent > 0) {
    records.push({
      date: '2026-11-10', // inside previous 30d (2026-10-19..2026-11-17)
      flow: {
        invitationsSent: prev.sent,
        acceptedInvitations: prev.accepted,
        repliedProspects: prev.replied,
        meetingsBooked: prev.meetings,
      },
      snapshots: { pendingInvitations: 10, unreadReplies: 0 },
    })
  }

  if (params.curr.sent > 0 || params.pending !== undefined || params.unread !== undefined) {
    records.push({
      date: params.obsDate ?? '2026-12-17', // inside current 30d (2026-11-18..2026-12-17)
      flow: {
        invitationsSent: params.curr.sent,
        acceptedInvitations: params.curr.accepted,
        repliedProspects: params.curr.replied,
        meetingsBooked: params.curr.meetings,
      },
      snapshots: {
        pendingInvitations: params.pending === undefined ? 20 : params.pending,
        unreadReplies: params.unread === undefined ? 0 : params.unread,
      },
    })
  }

  return {
    id: params.id,
    name: params.name,
    targetPersona: 'Test Persona',
    status: params.status ?? 'active',
    startDate: '2026-10-01',
    dailyCap: 100,
    dailyRecords: records,
  }
}

describe('generateCampaignIntelligence unit tests', () => {
  it('selects strongest campaign using full-precision weighted overall reply rate and stable tie-breaking', () => {
    const campaigns: Campaign[] = [
      buildSimpleCampaign({
        id: 'camp-b',
        name: 'Camp B',
        curr: { sent: 100, accepted: 40, replied: 12, meetings: 3 }, // 0.12
      }),
      buildSimpleCampaign({
        id: 'camp-a',
        name: 'Camp A',
        curr: { sent: 100, accepted: 40, replied: 12, meetings: 3 }, // 0.12 tie -> 'camp-a' < 'camp-b'
      }),
      buildSimpleCampaign({
        id: 'camp-low',
        name: 'Camp Low',
        curr: { sent: 200, accepted: 60, replied: 10, meetings: 2 }, // 0.05
      }),
      buildSimpleCampaign({
        id: 'camp-tiny',
        name: 'Camp Tiny',
        curr: { sent: 10, accepted: 10, replied: 5, meetings: 2 }, // 0.50 but < 50 invites!
      }),
    ]

    const dashboard = getDashboardAnalytics(campaigns, 30)
    const before = JSON.stringify(dashboard)
    const result = generateCampaignIntelligence(dashboard)

    // Input immutability
    expect(JSON.stringify(dashboard)).toBe(before)

    const winner = result.insights.find((i) => i.ruleId === 'STRONGEST_CAMPAIGN')
    expect(winner).toBeDefined()
    expect(winner?.campaignId).toBe('camp-a')
  })

  it('handles declining performance exactly at 3.0 pp boundary and consolidates dual declines', () => {
    const campaigns: Campaign[] = [
      buildSimpleCampaign({
        id: 'dual-drop',
        name: 'Dual Drop',
        curr: { sent: 100, accepted: 30, replied: 7, meetings: 2 }, // accept 0.30, reply 0.07
        prev: { sent: 100, accepted: 33, replied: 10, meetings: 3 }, // accept 0.33 (-3.0 pp), reply 0.10 (-3.0 pp)
      }),
      buildSimpleCampaign({
        id: 'small-drop',
        name: 'Small Drop',
        curr: { sent: 100, accepted: 31, replied: 8, meetings: 2 }, // accept -2.0 pp, reply -2.0 pp
        prev: { sent: 100, accepted: 33, replied: 10, meetings: 3 },
      }),
    ]

    const result = generateCampaignIntelligence(getDashboardAnalytics(campaigns, 30))
    const declines = result.insights.filter((i) => i.ruleId === 'DECLINING_PERFORMANCE')
    expect(declines).toHaveLength(1)
    expect(declines[0].campaignId).toBe('dual-drop')
    expect(declines[0].metricScope).toBe('multiple')
    expect(declines[0].severity).toBe('high')
  })

  it('triggers positive trend at >= +3.0 pp and deduplicates against strongest campaign', () => {
    const campaigns: Campaign[] = [
      buildSimpleCampaign({
        id: 'improving',
        name: 'Improving',
        curr: { sent: 100, accepted: 36, replied: 12, meetings: 3 }, // accept +6 pp, reply +4 pp
        prev: { sent: 100, accepted: 30, replied: 8, meetings: 2 },
      }),
      buildSimpleCampaign({
        id: 'baseline',
        name: 'Baseline',
        curr: { sent: 100, accepted: 30, replied: 6, meetings: 2 },
        prev: { sent: 100, accepted: 30, replied: 6, meetings: 2 },
      }),
    ]

    const result = generateCampaignIntelligence(getDashboardAnalytics(campaigns, 30))
    expect(result.insights.some((i) => i.ruleId === 'STRONGEST_CAMPAIGN' && i.campaignId === 'improving')).toBe(true)
    const positive = result.insights.find((i) => i.ruleId === 'POSITIVE_TREND')
    // Overall reply rate deduplicated against STRONGEST_CAMPAIGN; acceptance +6 pp kept
    expect(positive?.metricScope).toBe('acceptanceRate')
  })

  it('detects acceptance bottleneck, meeting bottleneck, and prefers HEALTHY_ACCEPT_LOW_REPLY over generic reply bottleneck', () => {
    const campaigns: Campaign[] = [
      buildSimpleCampaign({
        id: 'accept-low',
        name: 'Low Accept',
        curr: { sent: 100, accepted: 20, replied: 6, meetings: 2 }, // accept 0.20 < 0.25
      }),
      buildSimpleCampaign({
        id: 'agency-style',
        name: 'Healthy Accept Low Reply',
        curr: { sent: 100, accepted: 40, replied: 4, meetings: 1 }, // accept 0.40 >= 0.30, post-accept 0.10 < 0.18
      }),
      buildSimpleCampaign({
        id: 'meeting-low',
        name: 'Low Meetings',
        curr: { sent: 100, accepted: 40, replied: 20, meetings: 2 }, // meeting 0.10 < 0.15
      }),
    ]

    const result = generateCampaignIntelligence(getDashboardAnalytics(campaigns, 30))
    expect(result.insights.some((i) => i.ruleId === 'ACCEPTANCE_BOTTLENECK' && i.campaignId === 'accept-low')).toBe(true)
    expect(result.insights.some((i) => i.ruleId === 'HEALTHY_ACCEPT_LOW_REPLY' && i.campaignId === 'agency-style')).toBe(true)
    expect(result.insights.some((i) => i.ruleId === 'POST_ACCEPT_REPLY_BOTTLENECK' && i.campaignId === 'agency-style')).toBe(false)
    expect(result.insights.some((i) => i.ruleId === 'MEETING_CONVERSION_BOTTLENECK' && i.campaignId === 'meeting-low')).toBe(true)
  })

  it('handles unread-reply snapshot rules, paused campaigns, older dates, and unavailable snapshots', () => {
    const campaigns: Campaign[] = [
      buildSimpleCampaign({
        id: 'active-backlog',
        name: 'Active Backlog',
        curr: { sent: 60, accepted: 20, replied: 10, meetings: 2 },
        unread: 5,
        obsDate: '2026-12-12',
      }),
      buildSimpleCampaign({
        id: 'paused-unread',
        name: 'Paused Unread',
        status: 'paused',
        curr: { sent: 0, accepted: 0, replied: 0, meetings: 0 },
        unread: 2,
        obsDate: '2026-12-14',
      }),
      buildSimpleCampaign({
        id: 'missing-snap',
        name: 'Missing Snap',
        curr: { sent: 60, accepted: 20, replied: 10, meetings: 2 },
        unread: null,
      }),
    ]

    const result = generateCampaignIntelligence(getDashboardAnalytics(campaigns, 30))
    const unreadAlerts = result.insights.filter((i) => i.ruleId === 'UNREAD_REPLIES_REVIEW')
    expect(unreadAlerts).toHaveLength(2)
    expect(unreadAlerts.find((a) => a.campaignId === 'active-backlog')?.observationDate).toBe('2026-12-12')
    expect(unreadAlerts.find((a) => a.campaignId === 'paused-unread')?.severity).toBe('high')
    expect(unreadAlerts.some((a) => a.campaignId === 'missing-snap')).toBe(false)
  })

  it('consolidates insufficient-data insight and handles empty analytics safely', () => {
    const emptyResult = generateCampaignIntelligence(getDashboardAnalytics([], 30))
    expect(emptyResult.insights).toEqual([])
    expect(emptyResult.alerts).toEqual([])

    const lowVol = [
      buildSimpleCampaign({
        id: 'low-vol',
        name: 'Low Volume',
        curr: { sent: 12, accepted: 5, replied: 1, meetings: 0 },
      }),
    ]
    const result = generateCampaignIntelligence(getDashboardAnalytics(lowVol, 30))
    const insufficient = result.insights.filter((i) => i.ruleId === 'INSUFFICIENT_DATA')
    expect(insufficient).toHaveLength(1)
    expect(insufficient[0].campaignId).toBe('low-vol')
  })

  it('produces unique stable IDs and deterministic ordering on repeated calls', () => {
    const campaigns = [
      buildSimpleCampaign({
        id: 'c1',
        name: 'C1',
        curr: { sent: 100, accepted: 35, replied: 10, meetings: 2 },
        prev: { sent: 100, accepted: 35, replied: 15, meetings: 3 },
        unread: 6,
      }),
      buildSimpleCampaign({
        id: 'c2',
        name: 'C2',
        status: 'paused',
        curr: { sent: 0, accepted: 0, replied: 0, meetings: 0 },
        unread: 3,
      }),
    ]
    const dash = getDashboardAnalytics(campaigns, 30)
    const r1 = generateCampaignIntelligence(dash)
    const r2 = generateCampaignIntelligence(dash)

    expect(r1.insights.map((i) => i.id)).toEqual(r2.insights.map((i) => i.id))
    const uniqueIds = new Set(r1.insights.map((i) => i.id))
    expect(uniqueIds.size).toBe(r1.insights.length)
  })

  it('orders high-severity alerts before medium-severity alerts in Needs Attention', () => {
    const campaigns = [
      buildSimpleCampaign({
        id: 'active-high-unread',
        name: 'Active High Unread',
        curr: { sent: 100, accepted: 40, replied: 15, meetings: 4 },
        unread: 12, // medium severity operational attention
      }),
      buildSimpleCampaign({
        id: 'paused-low-unread',
        name: 'Paused Low Unread',
        status: 'paused',
        curr: { sent: 0, accepted: 0, replied: 0, meetings: 0 },
        unread: 2, // high severity operational attention
      }),
      buildSimpleCampaign({
        id: 'accept-decline',
        name: 'Accept Decline',
        curr: { sent: 100, accepted: 26, replied: 10, meetings: 3 }, // -10 pp accept (medium)
        prev: { sent: 100, accepted: 36, replied: 10, meetings: 3 },
      }),
    ]

    const result = generateCampaignIntelligence(getDashboardAnalytics(campaigns, 30))
    expect(result.alerts[0].severity).toBe('high')
    expect(result.alerts[0].campaignId).toBe('paused-low-unread')

    const firstMediumIndex = result.alerts.findIndex((a) => a.severity === 'medium')
    const lastHighIndex = result.alerts.map((a) => a.severity).lastIndexOf('high')
    expect(lastHighIndex).toBeLessThan(firstMediumIndex)
  })
})
