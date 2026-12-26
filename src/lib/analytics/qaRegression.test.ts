import { describe, expect, it, vi } from 'vitest'
import { MOCK_CAMPAIGNS } from '@/data/mockCampaigns'
import { DEFAULT_CAMPAIGN_TABLE_QUERY, filterAndSortCampaigns } from './campaignTable'
import { downloadCsvFile, serializeCampaignsToCsv } from './csvExport'
import { getDashboardAnalytics } from './dashboard'

describe('Layer 8 Analytics & CSV QA Regression', () => {
  it.each([
    { days: 7 as const, sent: 594, accepted: 238, replied: 49, meetings: 11 },
    { days: 30 as const, sent: 2750, accepted: 1048, replied: 203, meetings: 48 },
    { days: 90 as const, sent: 8917, accepted: 3151, replied: 700, meetings: 160 },
  ])('matches approved portfolio totals for %dd range', ({ days, sent, accepted, replied, meetings }) => {
    const dash = getDashboardAnalytics(MOCK_CAMPAIGNS, days)
    expect(dash.portfolio.currentTotals).toEqual({
      invitationsSent: sent,
      acceptedInvitations: accepted,
      repliedProspects: replied,
      meetingsBooked: meetings,
    })
    // Point-in-time snapshots remain identical across windows with fixed D_max
    expect(dash.portfolio.snapshots.pendingInvitations.total).toBe(737)
    expect(dash.portfolio.snapshots.unreadReplies.total).toBe(46)
    expect(dash.portfolio.snapshots.referenceEndDate).toBe('2026-12-17')
  })

  it('matches approved 30-day default portfolio rates and meetings comparison', () => {
    const dash = getDashboardAnalytics(MOCK_CAMPAIGNS, 30)
    expect(dash.portfolio.currentRates.acceptanceRate! * 100).toBeCloseTo(38.1, 1)
    expect(dash.portfolio.currentRates.overallReplyRate! * 100).toBeCloseTo(7.4, 1)
    expect(dash.portfolio.currentRates.postAcceptanceReplyRate! * 100).toBeCloseTo(19.4, 1)

    const meetingsComp = dash.portfolio.countComparisons.meetingsBooked
    expect(meetingsComp.status).toBe('calculable')
    expect(meetingsComp.current).toBe(48)
    expect(meetingsComp.previous).toBe(53)
    if (meetingsComp.status === 'calculable') {
      expect(meetingsComp.percentageChange).toBeCloseTo(-9.4, 1)
    }
  })

  it('exports exact expected fields for 30-day Recruiter Outreach CSV', () => {
    const dash = getDashboardAnalytics(MOCK_CAMPAIGNS, 30)
    const rows = filterAndSortCampaigns(dash.campaigns, {
      ...DEFAULT_CAMPAIGN_TABLE_QUERY,
      searchQuery: 'Recruiter',
    })
    expect(rows).toHaveLength(1)

    const csv = serializeCampaignsToCsv(rows, dash.windows.current)
    const [, dataRow] = csv.split('\r\n')
    expect(dataRow).toBe(
      'recruiter-outreach,Recruiter Outreach,active,2026-11-18,2026-12-17,648,229,37,7,35.3,5.7,16.2,18.9,-4.2,199,2026-12-17,10,2026-12-17',
    )
  })

  it('cleans up generated object URL after downloadCsvFile', () => {
    const createSpy = vi.fn(() => 'blob:mock-url')
    const revokeSpy = vi.fn()
    vi.stubGlobal('URL', {
      createObjectURL: createSpy,
      revokeObjectURL: revokeSpy,
    })

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    downloadCsvFile('a,b\r\n1,2', 'test.csv')

    expect(createSpy).toHaveBeenCalledTimes(1)
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-url')

    clickSpy.mockRestore()
    vi.unstubAllGlobals()
  })
})
