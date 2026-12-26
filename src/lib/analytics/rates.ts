import type { FlowTotals, MetricRates } from './types'

/**
 * Divides numerator by denominator, returning null when denominator <= 0.
 * Never returns NaN, Infinity, or a misleading 0 when denominator is 0.
 */
export function safeDivide(numerator: number, denominator: number): number | null {
  if (denominator <= 0 || !Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    return null
  }
  return numerator / denominator
}

/**
 * Computes weighted conversion rates from aggregated flow totals.
 * Rates are stored as unrounded normalized fractions in [0, 1], or null if denominator is 0.
 */
export function computeMetricRates(totals: FlowTotals): MetricRates {
  return {
    acceptanceRate: safeDivide(totals.acceptedInvitations, totals.invitationsSent),
    overallReplyRate: safeDivide(totals.repliedProspects, totals.invitationsSent),
    postAcceptanceReplyRate: safeDivide(totals.repliedProspects, totals.acceptedInvitations),
    meetingConversionRate: safeDivide(totals.meetingsBooked, totals.repliedProspects),
  }
}

