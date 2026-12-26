import { parseUtcDate } from './dateRange'
import type {
  Campaign,
  CampaignSnapshots,
  DailyCampaignActivity,
  PortfolioSnapshotMetric,
  PortfolioSnapshots,
  SnapshotObservation,
  UtcDateString,
} from './types'

const UNAVAILABLE_OBSERVATION: SnapshotObservation = {
  value: null,
  observationDate: null,
  isAvailable: false,
}

function getLatestEligibleSnapshot(
  records: readonly DailyCampaignActivity[],
  periodEndDate: UtcDateString,
  selector: (record: DailyCampaignActivity) => number | null,
): SnapshotObservation {
  parseUtcDate(periodEndDate)

  let latestDate: UtcDateString | null = null
  let latestValue: number | null = null

  for (const record of records) {
    parseUtcDate(record.date)
    if (record.date > periodEndDate) {
      continue
    }
    const candidate = selector(record)
    if (candidate === null) {
      continue
    }
    if (latestDate === null || record.date >= latestDate) {
      latestDate = record.date
      latestValue = candidate
    }
  }

  if (latestDate === null || latestValue === null) {
    return UNAVAILABLE_OBSERVATION
  }

  return {
    value: latestValue,
    observationDate: latestDate,
    isAvailable: true,
  }
}

/**
 * Resolves the latest eligible point-in-time snapshots (at or before periodEndDate)
 * for a single campaign. Never sums snapshots across days and never uses future dates.
 */
export function getCampaignSnapshots(
  records: readonly DailyCampaignActivity[],
  periodEndDate: UtcDateString,
): CampaignSnapshots {
  return {
    pendingInvitations: getLatestEligibleSnapshot(
      records,
      periodEndDate,
      (record) => record.snapshots.pendingInvitations,
    ),
    unreadReplies: getLatestEligibleSnapshot(
      records,
      periodEndDate,
      (record) => record.snapshots.unreadReplies,
    ),
  }
}

function aggregatePortfolioSnapshotMetric(
  observations: readonly SnapshotObservation[],
): PortfolioSnapshotMetric {
  const totalCampaigns = observations.length
  let availableCampaigns = 0
  let sum = 0

  for (const obs of observations) {
    if (obs.isAvailable && obs.value !== null) {
      availableCampaigns += 1
      sum += obs.value
    }
  }

  return {
    total: availableCampaigns > 0 ? sum : null,
    availableCampaigns,
    totalCampaigns,
    isComplete: totalCampaigns > 0 && availableCampaigns === totalCampaigns,
  }
}

/**
 * Aggregates portfolio snapshots by summing each campaign's latest eligible observation
 * at or before periodEndDate, while exposing explicit coverage metadata.
 */
export function aggregatePortfolioSnapshots(
  campaigns: readonly Campaign[],
  periodEndDate: UtcDateString,
): PortfolioSnapshots {
  const campaignSnapshots = campaigns.map((campaign) =>
    getCampaignSnapshots(campaign.dailyRecords, periodEndDate),
  )

  return {
    pendingInvitations: aggregatePortfolioSnapshotMetric(
      campaignSnapshots.map((s) => s.pendingInvitations),
    ),
    unreadReplies: aggregatePortfolioSnapshotMetric(
      campaignSnapshots.map((s) => s.unreadReplies),
    ),
    referenceEndDate: periodEndDate,
  }
}

