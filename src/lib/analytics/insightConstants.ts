/**
 * Configurable demonstration heuristics for deterministic, rule-based campaign intelligence.
 *
 * IMPORTANT: These constants are illustrative product heuristics for this unofficial concept,
 * NOT validated industry benchmarks or statistical significance thresholds.
 */
export const INSIGHT_THRESHOLDS = {
  /** Minimum invitations sent in a period for campaign-level rate comparisons & rankings. */
  minInvitations: 50,
  /** Minimum accepted invitations required for post-acceptance reply-rate diagnosis. */
  minAccepted: 15,
  /** Minimum unique replied prospects required for meeting-conversion diagnosis. */
  minReplied: 10,
  /** Minimum percentage-point change (|delta pp| >= 3.0) for trend insights. */
  significantRateChangePP: 3.0,
  /** Acceptance rate below this fraction (< 0.25) triggers an acceptance bottleneck. */
  acceptanceBottleneckMax: 0.25,
  /** Acceptance rate at or above this fraction (>= 0.30) is treated as healthy. */
  healthyAcceptanceMin: 0.3,
  /** Post-acceptance reply rate below this fraction (< 0.18) triggers a reply bottleneck. */
  postAcceptReplyThreshold: 0.18,
  /** Meeting conversion rate below this fraction (< 0.15) triggers a meeting bottleneck. */
  meetingConversionThreshold: 0.15,
  /** Unread reply snapshot count at or above this integer (>= 5) triggers review. */
  unreadReplyBacklogMin: 5,
} as const

/** Small floating-point tolerance for exact percentage-point boundary comparisons. */
export const PP_EPSILON = 1e-9

/**
 * Deterministic priority rank ordering (lower number = higher priority).
 */
export const PRIORITY_GROUP_ORDER = {
  declining_performance: 1,
  operational_attention: 2,
  conversion_opportunity: 3,
  positive_performance: 4,
  insufficient_data: 5,
} as const
