import type {
  CampaignCountComparisons,
  CampaignRateComparisons,
  CountComparison,
  FlowTotals,
  MetricRates,
  RateComparison,
} from './types'

/**
 * Compares two non-negative period flow counts.
 * - prev > 0: calculable percentage change ((curr - prev) / prev) * 100
 * - prev === 0 && curr > 0: new_activity
 * - prev === 0 && curr === 0: no_activity
 */
export function compareCounts(current: number, previous: number): CountComparison {
  if (previous > 0) {
    const absoluteChange = current - previous
    return {
      status: 'calculable',
      current,
      previous,
      absoluteChange,
      percentageChange: (absoluteChange / previous) * 100,
    }
  }

  if (current > 0) {
    return {
      status: 'new_activity',
      current,
      previous: 0,
      absoluteChange: current,
      percentageChange: null,
    }
  }

  return {
    status: 'no_activity',
    current: 0,
    previous: 0,
    absoluteChange: 0,
    percentageChange: null,
  }
}

/**
 * Compares two normalized rates [0, 1] in percentage points: (current - previous) * 100.
 * Returns unavailable if either rate is null.
 */
export function compareRates(
  current: number | null,
  previous: number | null,
): RateComparison {
  if (current === null || previous === null) {
    return {
      status: 'unavailable',
      current,
      previous,
      percentagePointChange: null,
    }
  }

  return {
    status: 'calculable',
    current,
    previous,
    percentagePointChange: (current - previous) * 100,
  }
}

export function compareFlowTotals(
  current: FlowTotals,
  previous: FlowTotals,
): CampaignCountComparisons {
  return {
    invitationsSent: compareCounts(current.invitationsSent, previous.invitationsSent),
    acceptedInvitations: compareCounts(
      current.acceptedInvitations,
      previous.acceptedInvitations,
    ),
    repliedProspects: compareCounts(current.repliedProspects, previous.repliedProspects),
    meetingsBooked: compareCounts(current.meetingsBooked, previous.meetingsBooked),
  }
}

export function compareMetricRates(
  current: MetricRates,
  previous: MetricRates,
): CampaignRateComparisons {
  return {
    acceptanceRate: compareRates(current.acceptanceRate, previous.acceptanceRate),
    overallReplyRate: compareRates(current.overallReplyRate, previous.overallReplyRate),
    postAcceptanceReplyRate: compareRates(
      current.postAcceptanceReplyRate,
      previous.postAcceptanceReplyRate,
    ),
    meetingConversionRate: compareRates(
      current.meetingConversionRate,
      previous.meetingConversionRate,
    ),
  }
}

