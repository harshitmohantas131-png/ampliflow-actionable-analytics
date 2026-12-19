import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CAMPAIGN_TABLE_QUERY,
  filterAndSortCampaigns,
} from './campaignTable'
import {
  CSV_HEADERS,
  escapeCsvTextCell,
  serializeCampaignsToCsv,
} from './csvExport'
import { getDashboardAnalytics } from './dashboard'
import type { Campaign } from './types'

function makeFixture(): Campaign[] {
  return [
    {
      id: 'c-alpha',
      name: 'Alpha, "Founders"',
      targetPersona: 'SaaS Founders',
      status: 'active',
      startDate: '2026-10-01',
      dailyCap: 100,
      dailyRecords: [
        {
          date: '2026-11-10',
          flow: { invitationsSent: 100, acceptedInvitations: 40, repliedProspects: 10, meetingsBooked: 2 },
          snapshots: { pendingInvitations: 50, unreadReplies: 0 },
        },
        {
          date: '2026-12-15',
          flow: { invitationsSent: 100, acceptedInvitations: 50, repliedProspects: 12, meetingsBooked: 4 },
          snapshots: { pendingInvitations: 40, unreadReplies: 3 },
        },
      ],
    },
    {
      id: 'c-beta',
      name: '=SUM(A1:A2) Beta',
      targetPersona: 'Sales Leaders',
      status: 'paused',
      startDate: '2026-10-01',
      dailyCap: 100,
      dailyRecords: [
        {
          date: '2026-11-10',
          flow: { invitationsSent: 100, acceptedInvitations: 40, repliedProspects: 10, meetingsBooked: 2 },
          snapshots: { pendingInvitations: 20, unreadReplies: 2 },
        },
        {
          date: '2026-12-15',
          flow: { invitationsSent: 200, acceptedInvitations: 60, repliedProspects: 10, meetingsBooked: 1 }, // reply 0.05 (-5.0 pp)
          snapshots: { pendingInvitations: 25, unreadReplies: 4 },
        },
      ],
    },
    {
      id: 'c-zero',
      name: 'Zero Activity Campaign',
      targetPersona: 'Enterprise',
      status: 'completed',
      startDate: '2026-10-01',
      dailyCap: 50,
      dailyRecords: [],
    },
  ]
}

describe('filterAndSortCampaigns', () => {
  it('supports trimmed case-insensitive search, status filtering, and composition without mutating input', () => {
    const dash = getDashboardAnalytics(makeFixture(), 30)
    const before = JSON.stringify(dash.campaigns)

    const byName = filterAndSortCampaigns(dash.campaigns, {
      ...DEFAULT_CAMPAIGN_TABLE_QUERY,
      searchQuery: '  beta  ',
    })
    expect(byName.map((c) => c.id)).toEqual(['c-beta'])

    const byPersona = filterAndSortCampaigns(dash.campaigns, {
      ...DEFAULT_CAMPAIGN_TABLE_QUERY,
      searchQuery: 'founders',
    })
    expect(byPersona.map((c) => c.id)).toEqual(['c-alpha'])

    const combined = filterAndSortCampaigns(dash.campaigns, {
      ...DEFAULT_CAMPAIGN_TABLE_QUERY,
      searchQuery: 'beta',
      statusFilter: 'active',
    })
    expect(combined).toHaveLength(0)

    expect(JSON.stringify(dash.campaigns)).toBe(before)
  })

  it('sorts numerically by full-precision rates and keeps null values last in both directions', () => {
    const dash = getDashboardAnalytics(makeFixture(), 30)

    const desc = filterAndSortCampaigns(dash.campaigns, {
      ...DEFAULT_CAMPAIGN_TABLE_QUERY,
      sortKey: 'overallReplyRate',
      sortDirection: 'desc',
    })
    expect(desc.map((c) => c.id)).toEqual(['c-alpha', 'c-beta', 'c-zero'])

    const asc = filterAndSortCampaigns(dash.campaigns, {
      ...DEFAULT_CAMPAIGN_TABLE_QUERY,
      sortKey: 'overallReplyRate',
      sortDirection: 'asc',
    })
    expect(asc.map((c) => c.id)).toEqual(['c-beta', 'c-alpha', 'c-zero'])
  })
})

describe('csvExport serialization', () => {
  it('escapes quotes, commas, line breaks, and neutralizes formula injection on text cells', () => {
    expect(escapeCsvTextCell('Alpha, "Founders"')).toBe('"Alpha, ""Founders"""')
    expect(escapeCsvTextCell('Line1\nLine2')).toBe('"Line1\nLine2"')
    expect(escapeCsvTextCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
    expect(escapeCsvTextCell('@cmd')).toBe("'@cmd")
  })

  it('serializes filtered dataset with unit headers, signed numeric deltas, genuine zeroes, and empty nulls', () => {
    const dash = getDashboardAnalytics(makeFixture(), 30)
    const csv = serializeCampaignsToCsv(dash.campaigns, dash.windows.current)
    const lines = csv.split('\r\n')

    expect(lines[0]).toBe(CSV_HEADERS.map(escapeCsvTextCell).join(','))
    expect(lines).toHaveLength(4)

    // c-alpha has commas/quotes escaped and unread = 3, pending = 40
    expect(lines[1]).toContain('"Alpha, ""Founders"""')
    expect(lines[1]).toContain(',50.0,12.0,')

    // c-beta formula-injection name escaped, signed numeric delta -5.0 NOT quoted as formula
    expect(lines[2]).toContain("'=SUM(A1:A2) Beta")
    expect(lines[2]).toContain(',-5.0,')

    // c-zero has genuine zeroes for flow counts and empty cells for null rates/snapshots
    expect(lines[3]).toContain('c-zero,Zero Activity Campaign,completed,2026-11-18,2026-12-17,0,0,0,0,,,,,,')
  })
})
