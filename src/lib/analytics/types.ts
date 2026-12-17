/**
 * Strict domain and analytics types for the Ampliflow Actionable Analytics concept.
 * All rates are stored internally as normalized fractions in [0, 1] or null when undefined.
 */

export type CampaignStatus = 'active' | 'paused' | 'completed'

export type DateRangeDays = 7 | 30 | 90

/** UTC calendar date string in YYYY-MM-DD format. */
export type UtcDateString = string

/**
 * Flow counts recorded on a single UTC calendar day for one campaign.
 * Simplified same-period funnel invariant:
 * meetingsBooked <= repliedProspects <= acceptedInvitations <= invitationsSent
 */
export interface DailyFlowMetrics {
  invitationsSent: number
  acceptedInvitations: number
  repliedProspects: number
  meetingsBooked: number
}

/**
 * Point-in-time operational queue counts observed at end of a UTC calendar day.
 * Snapshots must NEVER be summed across multiple days.
 */
export interface DailySnapshotMetrics {
  pendingInvitations: number | null
  unreadReplies: number | null
}

export interface DailyCampaignActivity {
  date: UtcDateString
  flow: DailyFlowMetrics
  snapshots: DailySnapshotMetrics
}

export interface Campaign {
  id: string
  name: string
  targetPersona: string
  /** Current demo status metadata (not reconstructed historical status). */
  status: CampaignStatus
  /** UTC calendar date (YYYY-MM-DD) when the campaign began. */
  startDate: UtcDateString
  dailyCap: number
  dailyRecords: readonly DailyCampaignActivity[]
}

export interface DateInterval {
  startDate: UtcDateString
  endDate: UtcDateString
  days: number
}

export interface DateWindows {
  dateRange: DateRangeDays
  referenceDate: UtcDateString
  current: DateInterval
  previous: DateInterval
}

export interface FlowTotals {
  invitationsSent: number
  acceptedInvitations: number
  repliedProspects: number
  meetingsBooked: number
}

/**
 * Weighted conversion rates stored as normalized fractions [0, 1].
 * null indicates a zero denominator (unavailable rate, distinct from 0).
 */
export interface MetricRates {
  acceptanceRate: number | null
  overallReplyRate: number | null
  postAcceptanceReplyRate: number | null
  meetingConversionRate: number | null
}

export type CountComparison =
  | {
      status: 'calculable'
      current: number
      previous: number
      absoluteChange: number
      /** Percentage change ((current - previous) / previous) * 100. */
      percentageChange: number
    }
  | {
      status: 'new_activity'
      current: number
      previous: 0
      absoluteChange: number
      percentageChange: null
    }
  | {
      status: 'no_activity'
      current: 0
      previous: 0
      absoluteChange: 0
      percentageChange: null
    }

export type RateComparison =
  | {
      status: 'calculable'
      current: number
      previous: number
      /** Percentage-point change: (current - previous) * 100. */
      percentagePointChange: number
    }
  | {
      status: 'unavailable'
      current: number | null
      previous: number | null
      percentagePointChange: null
    }

export interface SnapshotObservation {
  value: number | null
  observationDate: UtcDateString | null
  isAvailable: boolean
}

export interface CampaignSnapshots {
  pendingInvitations: SnapshotObservation
  unreadReplies: SnapshotObservation
}

export interface PortfolioSnapshotMetric {
  /** Sum of latest eligible campaign snapshots; null if zero campaigns have observations. */
  total: number | null
  availableCampaigns: number
  totalCampaigns: number
  isComplete: boolean
}

export interface PortfolioSnapshots {
  pendingInvitations: PortfolioSnapshotMetric
  unreadReplies: PortfolioSnapshotMetric
  referenceEndDate: UtcDateString
}

export type FunnelStageKey =
  | 'invitationsSent'
  | 'acceptedInvitations'
  | 'repliedProspects'
  | 'meetingsBooked'

export interface FunnelStage {
  key: FunnelStageKey
  label: string
  count: number
  /** Conversion fraction [0, 1] from preceding stage; 1 for initial stage when count > 0, null if denominator is 0. */
  conversionFromPrevious: number | null
  /** Count dropped from preceding stage (0 for initial stage). */
  dropOffCount: number
  /** Drop-off fraction [0, 1] from preceding stage; null if preceding count is 0. */
  dropOffRate: number | null
  /** Conversion fraction [0, 1] relative to initial invitationsSent; null if invitationsSent is 0. */
  overallConversion: number | null
}

export interface TimeSeriesPoint {
  date: UtcDateString
  invitationsSent: number
  acceptedInvitations: number
  repliedProspects: number
  meetingsBooked: number
}

export interface CampaignRateComparisons {
  acceptanceRate: RateComparison
  overallReplyRate: RateComparison
  postAcceptanceReplyRate: RateComparison
  meetingConversionRate: RateComparison
}

export interface CampaignCountComparisons {
  invitationsSent: CountComparison
  acceptedInvitations: CountComparison
  repliedProspects: CountComparison
  meetingsBooked: CountComparison
}

export interface CampaignAnalyticsSummary {
  id: string
  name: string
  targetPersona: string
  status: CampaignStatus
  startDate: UtcDateString
  dailyCap: number
  currentTotals: FlowTotals
  previousTotals: FlowTotals
  currentRates: MetricRates
  previousRates: MetricRates
  countComparisons: CampaignCountComparisons
  rateComparisons: CampaignRateComparisons
  snapshots: CampaignSnapshots
  previousSnapshots: CampaignSnapshots
}

export interface PortfolioAnalyticsSummary {
  currentTotals: FlowTotals
  previousTotals: FlowTotals
  currentRates: MetricRates
  previousRates: MetricRates
  countComparisons: CampaignCountComparisons
  rateComparisons: CampaignRateComparisons
  snapshots: PortfolioSnapshots
  previousSnapshots: PortfolioSnapshots
}

export interface DashboardAnalytics {
  windows: DateWindows
  portfolio: PortfolioAnalyticsSummary
  funnel: readonly FunnelStage[]
  timeSeries: readonly TimeSeriesPoint[]
  campaigns: readonly CampaignAnalyticsSummary[]
}

