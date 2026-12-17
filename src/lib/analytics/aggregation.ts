import { isDateInInterval } from './dateRange'
import type { Campaign, DailyCampaignActivity, DateInterval, FlowTotals } from './types'

export const EMPTY_FLOW_TOTALS: FlowTotals = {
  invitationsSent: 0,
  acceptedInvitations: 0,
  repliedProspects: 0,
  meetingsBooked: 0,
}

/**
 * Aggregates flow metrics for a single campaign's daily records within an inclusive UTC interval.
 * Missing activity days are implicitly normalized to 0; input array is never mutated.
 */
export function aggregateCampaignFlow(
  records: readonly DailyCampaignActivity[],
  interval: DateInterval,
): FlowTotals {
  let invitationsSent = 0
  let acceptedInvitations = 0
  let repliedProspects = 0
  let meetingsBooked = 0

  for (const record of records) {
    if (!isDateInInterval(record.date, interval)) {
      continue
    }
    invitationsSent += record.flow.invitationsSent
    acceptedInvitations += record.flow.acceptedInvitations
    repliedProspects += record.flow.repliedProspects
    meetingsBooked += record.flow.meetingsBooked
  }

  return {
    invitationsSent,
    acceptedInvitations,
    repliedProspects,
    meetingsBooked,
  }
}

/** Sums an array of FlowTotals without mutating inputs. */
export function sumFlowTotals(totalsList: readonly FlowTotals[]): FlowTotals {
  let invitationsSent = 0
  let acceptedInvitations = 0
  let repliedProspects = 0
  let meetingsBooked = 0

  for (const item of totalsList) {
    invitationsSent += item.invitationsSent
    acceptedInvitations += item.acceptedInvitations
    repliedProspects += item.repliedProspects
    meetingsBooked += item.meetingsBooked
  }

  return {
    invitationsSent,
    acceptedInvitations,
    repliedProspects,
    meetingsBooked,
  }
}

/**
 * Aggregates portfolio-level flow totals across all campaigns within an inclusive UTC interval.
 * Guaranteed to equal the sum of individual campaign totals.
 */
export function aggregatePortfolioFlow(
  campaigns: readonly Campaign[],
  interval: DateInterval,
): FlowTotals {
  return sumFlowTotals(
    campaigns.map((campaign) => aggregateCampaignFlow(campaign.dailyRecords, interval)),
  )
}

