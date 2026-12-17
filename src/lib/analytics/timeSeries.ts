import { enumerateUtcDates, isDateInInterval } from './dateRange'
import type { Campaign, DailyCampaignActivity, DateInterval, TimeSeriesPoint } from './types'

function accumulateRecordsByDate(
  records: readonly DailyCampaignActivity[],
  interval: DateInterval,
  buckets: Map<string, TimeSeriesPoint>,
): void {
  for (const record of records) {
    if (!isDateInInterval(record.date, interval)) {
      continue
    }
    const point = buckets.get(record.date)
    if (!point) {
      continue
    }
    point.invitationsSent += record.flow.invitationsSent
    point.acceptedInvitations += record.flow.acceptedInvitations
    point.repliedProspects += record.flow.repliedProspects
    point.meetingsBooked += record.flow.meetingsBooked
  }
}

/**
 * Generates a chronological daily time series with exactly one entry per UTC calendar day
 * in the interval. Missing daily flow records are normalized to 0.
 */
export function buildPortfolioTimeSeries(
  campaigns: readonly Campaign[],
  interval: DateInterval,
): readonly TimeSeriesPoint[] {
  const dates = enumerateUtcDates(interval)
  const buckets = new Map<string, TimeSeriesPoint>()

  for (const date of dates) {
    buckets.set(date, {
      date,
      invitationsSent: 0,
      acceptedInvitations: 0,
      repliedProspects: 0,
      meetingsBooked: 0,
    })
  }

  for (const campaign of campaigns) {
    accumulateRecordsByDate(campaign.dailyRecords, interval, buckets)
  }

  return dates.map((date) => buckets.get(date)!)
}

/** Generates a chronological daily time series for a single campaign. */
export function buildCampaignTimeSeries(
  campaign: Campaign,
  interval: DateInterval,
): readonly TimeSeriesPoint[] {
  return buildPortfolioTimeSeries([campaign], interval)
}

