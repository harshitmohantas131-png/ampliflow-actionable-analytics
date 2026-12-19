import type { CampaignAnalyticsSummary, CampaignStatus } from './types'

export type CampaignStatusFilter = 'all' | CampaignStatus

export type CampaignSortKey =
  | 'name'
  | 'invitationsSent'
  | 'acceptanceRate'
  | 'overallReplyRate'
  | 'meetingsBooked'
  | 'replyRateChange'

export type SortDirection = 'asc' | 'desc'

export interface CampaignTableQuery {
  searchQuery: string
  statusFilter: CampaignStatusFilter
  sortKey: CampaignSortKey
  sortDirection: SortDirection
}

export const DEFAULT_CAMPAIGN_TABLE_QUERY: CampaignTableQuery = {
  searchQuery: '',
  statusFilter: 'all',
  sortKey: 'invitationsSent',
  sortDirection: 'desc',
}

function getNumericSortValue(
  campaign: CampaignAnalyticsSummary,
  sortKey: Exclude<CampaignSortKey, 'name'>,
): number | null {
  switch (sortKey) {
    case 'invitationsSent':
      return campaign.currentTotals.invitationsSent
    case 'acceptanceRate':
      return campaign.currentRates.acceptanceRate
    case 'overallReplyRate':
      return campaign.currentRates.overallReplyRate
    case 'meetingsBooked':
      return campaign.currentTotals.meetingsBooked
    case 'replyRateChange': {
      const comp = campaign.rateComparisons.overallReplyRate
      return comp.status === 'calculable' ? comp.percentagePointChange : null
    }
  }
}

/**
 * Pure filtering and sorting for the campaign comparison table.
 * - Case-insensitive trimmed search matches campaign name and target persona.
 * - Status filter composes with search.
 * - Full-precision numeric values are used for sorting.
 * - Null/unavailable values are ALWAYS placed at the end in either sort direction.
 * - Stable tie-breaking by ascending campaign ID. Never mutates input array.
 */
export function filterAndSortCampaigns(
  campaigns: readonly CampaignAnalyticsSummary[],
  query: CampaignTableQuery,
): readonly CampaignAnalyticsSummary[] {
  const normalizedSearch = query.searchQuery.trim().toLowerCase()

  const filtered = campaigns.filter((campaign) => {
    if (query.statusFilter !== 'all' && campaign.status !== query.statusFilter) {
      return false
    }
    if (normalizedSearch.length > 0) {
      const matchesName = campaign.name.toLowerCase().includes(normalizedSearch)
      const matchesPersona = campaign.targetPersona.toLowerCase().includes(normalizedSearch)
      return matchesName || matchesPersona
    }
    return true
  })

  const multiplier = query.sortDirection === 'asc' ? 1 : -1

  return [...filtered].sort((a, b) => {
    if (query.sortKey === 'name') {
      const nameDiff = a.name.localeCompare(b.name)
      if (nameDiff !== 0) return nameDiff * multiplier
      return a.id.localeCompare(b.id)
    }

    const valA = getNumericSortValue(a, query.sortKey)
    const valB = getNumericSortValue(b, query.sortKey)

    // Always place null/unavailable values at the end regardless of direction
    if (valA === null && valB === null) return a.id.localeCompare(b.id)
    if (valA === null) return 1
    if (valB === null) return -1

    const diff = valA - valB
    if (Math.abs(diff) > 1e-12) return diff * multiplier
    return a.id.localeCompare(b.id)
  })
}
