import type { CampaignStatus, DateInterval, DateRangeDays, DateWindows, UtcDateString } from './types'

export type InsightRuleId =
  | 'STRONGEST_CAMPAIGN'
  | 'DECLINING_PERFORMANCE'
  | 'POSITIVE_TREND'
  | 'ACCEPTANCE_BOTTLENECK'
  | 'POST_ACCEPT_REPLY_BOTTLENECK'
  | 'MEETING_CONVERSION_BOTTLENECK'
  | 'HEALTHY_ACCEPT_LOW_REPLY'
  | 'UNREAD_REPLIES_REVIEW'
  | 'INSUFFICIENT_DATA'

export type InsightCategory =
  | 'positive_performance'
  | 'declining_performance'
  | 'conversion_opportunity'
  | 'operational_attention'
  | 'insufficient_data'

export type InsightSeverity = 'high' | 'medium' | 'low' | 'info'

export type InsightMetricScope =
  | 'overallReplyRate'
  | 'acceptanceRate'
  | 'postAcceptanceReplyRate'
  | 'meetingConversionRate'
  | 'unreadReplies'
  | 'multiple'

export interface StrongestBenchmarkEvidence {
  kind: 'strongest_benchmark'
  campaignReplyRate: number
  portfolioReplyRate: number
  differencePP: number
  invitationsSent: number
  repliedProspects: number
}

export interface RateDeltaItem {
  metric: 'acceptanceRate' | 'overallReplyRate'
  label: string
  currentRate: number
  previousRate: number
  percentagePointChange: number
  currentSample: number
  previousSample: number
}

export interface RateComparisonEvidence {
  kind: 'rate_comparison'
  items: readonly RateDeltaItem[]
  thresholdPP: number
}

export interface ThresholdCheckEvidence {
  kind: 'threshold_check'
  metricLabel: string
  actualRate: number
  thresholdRate: number
  denominatorLabel: string
  denominatorCount: number
  secondaryMetricLabel?: string
  secondaryActualRate?: number
  secondaryThresholdRate?: number
  portfolioAcceptanceRate?: number | null
}

export interface UnreadSnapshotEvidence {
  kind: 'unread_snapshot'
  unreadReplies: number
  threshold: number
  observationDate: UtcDateString
  campaignStatus: CampaignStatus
  isPausedWithUnread: boolean
}

export interface InsufficientSampleEvidence {
  kind: 'insufficient_sample'
  invitationsSent: number
  acceptedInvitations: number
  repliedProspects: number
  skippedChecks: readonly string[]
}

export type InsightEvidence =
  | StrongestBenchmarkEvidence
  | RateComparisonEvidence
  | ThresholdCheckEvidence
  | UnreadSnapshotEvidence
  | InsufficientSampleEvidence

export interface InsightNavigationTarget {
  type: 'campaign_drawer'
  campaignId: string
}

export interface CampaignInsight {
  /** Stable deterministic ID scoped to rule, campaign, metric scope, and period interval. */
  id: string
  ruleId: InsightRuleId
  campaignId: string
  campaignName: string
  campaignStatus: CampaignStatus
  dateRange: DateRangeDays
  interval: DateInterval
  severity: InsightSeverity
  category: InsightCategory
  metricScope: InsightMetricScope
  title: string
  description: string
  suggestedAction: string
  evidence: InsightEvidence
  sampleSizeLabel: string
  observationDate: UtcDateString | null
  navigationTarget: InsightNavigationTarget
  /** Internal deterministic numeric tie-break value (higher = surfaced earlier within group). */
  sortMagnitude: number
}

export interface SuppressedFinding {
  ruleId: InsightRuleId
  campaignId: string
  campaignName: string
  reason: string
}

export interface CampaignIntelligenceSummary {
  totalInsights: number
  totalAlerts: number
  highPriorityAlerts: number
  positiveCount: number
  opportunityCount: number
  insufficientDataCount: number
}

export interface CampaignIntelligenceResult {
  /** Stable period key (e.g. "30d:2026-11-18_2026-12-17") for isolated review state. */
  periodKey: string
  windows: DateWindows
  /** All prioritized, deduplicated Smart Insights. */
  insights: readonly CampaignInsight[]
  /** Actionable subset surfaced in Needs Attention (declines, unread backlogs, bottlenecks). */
  alerts: readonly CampaignInsight[]
  /** Transparent audit of suppressed or deduplicated rule evaluations. */
  suppressed: readonly SuppressedFinding[]
  summary: CampaignIntelligenceSummary
}
