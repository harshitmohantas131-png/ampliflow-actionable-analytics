import { INSIGHT_THRESHOLDS, PP_EPSILON } from './insightConstants'
import type {
  CampaignInsight,
  InsightMetricScope,
  InsightRuleId,
  RateDeltaItem,
  SuppressedFinding,
} from './insightTypes'
import type {
  CampaignAnalyticsSummary,
  DateInterval,
  DateRangeDays,
  PortfolioAnalyticsSummary,
} from './types'

export interface RuleContext {
  dateRange: DateRangeDays
  interval: DateInterval
  portfolio: PortfolioAnalyticsSummary
}

export function buildInsightId(
  ruleId: InsightRuleId,
  campaignId: string,
  metricScope: InsightMetricScope,
  interval: DateInterval,
): string {
  return `${ruleId}:${campaignId}:${metricScope}:${interval.startDate}_${interval.endDate}`
}

function pct(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`
}

function signedPP(pp: number): string {
  const clean = Math.abs(pp) < 0.05 ? 0 : pp
  return `${clean > 0 ? '+' : ''}${clean.toFixed(1)} pp`
}

/**
 * Selects at most one strongest campaign using full-precision overall reply rate.
 * Tie-breakers: higher replied-prospect count, then ascending campaign ID.
 */
export function evaluateStrongestCampaign(
  campaigns: readonly CampaignAnalyticsSummary[],
  ctx: RuleContext,
): { insight: CampaignInsight | null; suppressed: SuppressedFinding[] } {
  const suppressed: SuppressedFinding[] = []
  const portfolioReplyRate = ctx.portfolio.currentRates.overallReplyRate

  if (portfolioReplyRate === null) {
    return { insight: null, suppressed }
  }

  const eligible = campaigns.filter((c) => {
    if (c.currentTotals.invitationsSent < INSIGHT_THRESHOLDS.minInvitations) {
      suppressed.push({
        ruleId: 'STRONGEST_CAMPAIGN',
        campaignId: c.id,
        campaignName: c.name,
        reason: `Below minimum ${INSIGHT_THRESHOLDS.minInvitations} invitations (${c.currentTotals.invitationsSent})`,
      })
      return false
    }
    const rate = c.currentRates.overallReplyRate
    if (rate === null) {
      suppressed.push({
        ruleId: 'STRONGEST_CAMPAIGN',
        campaignId: c.id,
        campaignName: c.name,
        reason: 'Overall reply rate is undefined',
      })
      return false
    }
    return rate > portfolioReplyRate
  })

  if (eligible.length === 0) {
    return { insight: null, suppressed }
  }

  eligible.sort((a, b) => {
    const rateDiff = (b.currentRates.overallReplyRate ?? 0) - (a.currentRates.overallReplyRate ?? 0)
    if (Math.abs(rateDiff) > 1e-12) return rateDiff
    const replyDiff = b.currentTotals.repliedProspects - a.currentTotals.repliedProspects
    if (replyDiff !== 0) return replyDiff
    return a.id.localeCompare(b.id)
  })

  const winner = eligible[0]
  const winnerRate = winner.currentRates.overallReplyRate!
  const diffPP = (winnerRate - portfolioReplyRate) * 100
  const isInactive = winner.status === 'completed' || winner.status === 'paused'

  const suggestedAction = isInactive
    ? `Campaign is currently ${winner.status}. Review its historical audience and message structure for reusable practices without restarting automatically.`
    : 'Review this campaign’s audience segment and follow-up cadence for practices that may be worth testing in lower-performing campaigns.'

  return {
    suppressed,
    insight: {
      id: buildInsightId('STRONGEST_CAMPAIGN', winner.id, 'overallReplyRate', ctx.interval),
      ruleId: 'STRONGEST_CAMPAIGN',
      campaignId: winner.id,
      campaignName: winner.name,
      campaignStatus: winner.status,
      dateRange: ctx.dateRange,
      interval: ctx.interval,
      severity: 'info',
      category: 'positive_performance',
      metricScope: 'overallReplyRate',
      title: `Strongest overall reply rate: ${winner.name}`,
      description: `Observed ${pct(winnerRate)} overall reply rate vs. ${pct(portfolioReplyRate)} weighted portfolio benchmark (${signedPP(diffPP)}).`,
      suggestedAction,
      evidence: {
        kind: 'strongest_benchmark',
        campaignReplyRate: winnerRate,
        portfolioReplyRate,
        differencePP: diffPP,
        invitationsSent: winner.currentTotals.invitationsSent,
        repliedProspects: winner.currentTotals.repliedProspects,
      },
      sampleSizeLabel: `${winner.currentTotals.invitationsSent} invitations, ${winner.currentTotals.repliedProspects} replies`,
      observationDate: ctx.interval.endDate,
      navigationTarget: { type: 'campaign_drawer', campaignId: winner.id },
      sortMagnitude: winnerRate,
    },
  }
}

/**
 * Evaluates acceptance rate and overall reply rate declines (>= 3.0 pp drop).
 * Consolidates both declines for one campaign into a single finding to avoid duplicate cards.
 */
export function evaluateDecliningPerformance(
  campaign: CampaignAnalyticsSummary,
  ctx: RuleContext,
): { insight: CampaignInsight | null; suppressed: SuppressedFinding[] } {
  const suppressed: SuppressedFinding[] = []
  const hasMinSamples =
    campaign.currentTotals.invitationsSent >= INSIGHT_THRESHOLDS.minInvitations &&
    campaign.previousTotals.invitationsSent >= INSIGHT_THRESHOLDS.minInvitations

  if (!hasMinSamples) {
    suppressed.push({
      ruleId: 'DECLINING_PERFORMANCE',
      campaignId: campaign.id,
      campaignName: campaign.name,
      reason: `Requires >= ${INSIGHT_THRESHOLDS.minInvitations} invitations in both periods (curr: ${campaign.currentTotals.invitationsSent}, prev: ${campaign.previousTotals.invitationsSent})`,
    })
    return { insight: null, suppressed }
  }

  const declines: RateDeltaItem[] = []
  const acceptComp = campaign.rateComparisons.acceptanceRate
  if (
    acceptComp.status === 'calculable' &&
    acceptComp.percentagePointChange <= -INSIGHT_THRESHOLDS.significantRateChangePP + PP_EPSILON
  ) {
    declines.push({
      metric: 'acceptanceRate',
      label: 'Acceptance rate',
      currentRate: acceptComp.current,
      previousRate: acceptComp.previous,
      percentagePointChange: acceptComp.percentagePointChange,
      currentSample: campaign.currentTotals.invitationsSent,
      previousSample: campaign.previousTotals.invitationsSent,
    })
  }

  const replyComp = campaign.rateComparisons.overallReplyRate
  if (
    replyComp.status === 'calculable' &&
    replyComp.percentagePointChange <= -INSIGHT_THRESHOLDS.significantRateChangePP + PP_EPSILON
  ) {
    declines.push({
      metric: 'overallReplyRate',
      label: 'Overall reply rate',
      currentRate: replyComp.current,
      previousRate: replyComp.previous,
      percentagePointChange: replyComp.percentagePointChange,
      currentSample: campaign.currentTotals.invitationsSent,
      previousSample: campaign.previousTotals.invitationsSent,
    })
  }

  if (declines.length === 0) {
    return { insight: null, suppressed }
  }

  const includesReplyDecline = declines.some((d) => d.metric === 'overallReplyRate')
  const metricScope: InsightMetricScope =
    declines.length > 1 ? 'multiple' : declines[0].metric
  const maxDrop = Math.max(...declines.map((d) => Math.abs(d.percentagePointChange)))

  const summaryParts = declines.map(
    (d) =>
      `${d.label} moved from ${pct(d.previousRate)} to ${pct(d.currentRate)} (${signedPP(d.percentagePointChange)})`,
  )

  return {
    suppressed,
    insight: {
      id: buildInsightId('DECLINING_PERFORMANCE', campaign.id, metricScope, ctx.interval),
      ruleId: 'DECLINING_PERFORMANCE',
      campaignId: campaign.id,
      campaignName: campaign.name,
      campaignStatus: campaign.status,
      dateRange: ctx.dateRange,
      interval: ctx.interval,
      severity: includesReplyDecline ? 'high' : 'medium',
      category: 'declining_performance',
      metricScope,
      title:
        declines.length > 1
          ? `Multiple rate declines: ${campaign.name}`
          : `${declines[0].label} declined: ${campaign.name}`,
      description: `${summaryParts.join('; ')} compared to the previous ${ctx.dateRange}-day window.`,
      suggestedAction: includesReplyDecline
        ? 'Review recent audience criteria, message relevance, and follow-up cadence before sending additional volume.'
        : 'Review recent targeting criteria and connection request notes rather than increasing outreach volume.',
      evidence: {
        kind: 'rate_comparison',
        items: declines,
        thresholdPP: INSIGHT_THRESHOLDS.significantRateChangePP,
      },
      sampleSizeLabel: `${campaign.currentTotals.invitationsSent} current / ${campaign.previousTotals.invitationsSent} previous invitations`,
      observationDate: ctx.interval.endDate,
      navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
      sortMagnitude: maxDrop,
    },
  }
}

/**
 * Evaluates positive rate improvements (>= +3.0 pp) across acceptance or overall reply rate.
 * Deduplicates against STRONGEST_CAMPAIGN when only overallReplyRate overlaps.
 */
export function evaluatePositiveTrend(
  campaign: CampaignAnalyticsSummary,
  ctx: RuleContext,
  strongestCampaignId: string | null,
): { insight: CampaignInsight | null; suppressed: SuppressedFinding[] } {
  const suppressed: SuppressedFinding[] = []
  const hasMinSamples =
    campaign.currentTotals.invitationsSent >= INSIGHT_THRESHOLDS.minInvitations &&
    campaign.previousTotals.invitationsSent >= INSIGHT_THRESHOLDS.minInvitations

  if (!hasMinSamples) {
    return { insight: null, suppressed }
  }

  const gains: RateDeltaItem[] = []
  const acceptComp = campaign.rateComparisons.acceptanceRate
  if (
    acceptComp.status === 'calculable' &&
    acceptComp.percentagePointChange >= INSIGHT_THRESHOLDS.significantRateChangePP - PP_EPSILON
  ) {
    gains.push({
      metric: 'acceptanceRate',
      label: 'Acceptance rate',
      currentRate: acceptComp.current,
      previousRate: acceptComp.previous,
      percentagePointChange: acceptComp.percentagePointChange,
      currentSample: campaign.currentTotals.invitationsSent,
      previousSample: campaign.previousTotals.invitationsSent,
    })
  }

  const replyComp = campaign.rateComparisons.overallReplyRate
  if (
    replyComp.status === 'calculable' &&
    replyComp.percentagePointChange >= INSIGHT_THRESHOLDS.significantRateChangePP - PP_EPSILON
  ) {
    const isOverlappingWinner = campaign.id === strongestCampaignId
    if (isOverlappingWinner) {
      suppressed.push({
        ruleId: 'POSITIVE_TREND',
        campaignId: campaign.id,
        campaignName: campaign.name,
        reason: 'Deduplicated against STRONGEST_CAMPAIGN for overall reply rate',
      })
    } else {
      gains.push({
        metric: 'overallReplyRate',
        label: 'Overall reply rate',
        currentRate: replyComp.current,
        previousRate: replyComp.previous,
        percentagePointChange: replyComp.percentagePointChange,
        currentSample: campaign.currentTotals.invitationsSent,
        previousSample: campaign.previousTotals.invitationsSent,
      })
    }
  }

  if (gains.length === 0) {
    return { insight: null, suppressed }
  }

  const metricScope: InsightMetricScope = gains.length > 1 ? 'multiple' : gains[0].metric
  const maxGain = Math.max(...gains.map((g) => g.percentagePointChange))
  const summaryParts = gains.map(
    (g) =>
      `${g.label} moved from ${pct(g.previousRate)} to ${pct(g.currentRate)} (${signedPP(g.percentagePointChange)})`,
  )

  return {
    suppressed,
    insight: {
      id: buildInsightId('POSITIVE_TREND', campaign.id, metricScope, ctx.interval),
      ruleId: 'POSITIVE_TREND',
      campaignId: campaign.id,
      campaignName: campaign.name,
      campaignStatus: campaign.status,
      dateRange: ctx.dateRange,
      interval: ctx.interval,
      severity: 'info',
      category: 'positive_performance',
      metricScope,
      title: `Notable improvement: ${campaign.name}`,
      description: `${summaryParts.join('; ')} relative to the previous ${ctx.dateRange}-day period.`,
      suggestedAction:
        'Note what changed in this period and continue monitoring over future windows to confirm consistency.',
      evidence: {
        kind: 'rate_comparison',
        items: gains,
        thresholdPP: INSIGHT_THRESHOLDS.significantRateChangePP,
      },
      sampleSizeLabel: `${campaign.currentTotals.invitationsSent} current / ${campaign.previousTotals.invitationsSent} previous invitations`,
      observationDate: ctx.interval.endDate,
      navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
      sortMagnitude: maxGain,
    },
  }
}

/**
 * Evaluates stage bottlenecks and the more specific HEALTHY_ACCEPT_LOW_REPLY rule.
 * Prefers HEALTHY_ACCEPT_LOW_REPLY over generic POST_ACCEPT_REPLY_BOTTLENECK when both trigger.
 */
export function evaluateConversionOpportunities(
  campaign: CampaignAnalyticsSummary,
  ctx: RuleContext,
): { insights: CampaignInsight[]; suppressed: SuppressedFinding[] } {
  const insights: CampaignInsight[] = []
  const suppressed: SuppressedFinding[] = []

  const invites = campaign.currentTotals.invitationsSent
  const accepted = campaign.currentTotals.acceptedInvitations
  const replied = campaign.currentTotals.repliedProspects

  const acceptRate = campaign.currentRates.acceptanceRate
  const postAcceptReplyRate = campaign.currentRates.postAcceptanceReplyRate
  const meetingRate = campaign.currentRates.meetingConversionRate
  const portfolioAccept = ctx.portfolio.currentRates.acceptanceRate

  // 1. Acceptance bottleneck (< 25%, >= 50 invites)
  if (invites >= INSIGHT_THRESHOLDS.minInvitations && acceptRate !== null) {
    if (acceptRate < INSIGHT_THRESHOLDS.acceptanceBottleneckMax) {
      insights.push({
        id: buildInsightId('ACCEPTANCE_BOTTLENECK', campaign.id, 'acceptanceRate', ctx.interval),
        ruleId: 'ACCEPTANCE_BOTTLENECK',
        campaignId: campaign.id,
        campaignName: campaign.name,
        campaignStatus: campaign.status,
        dateRange: ctx.dateRange,
        interval: ctx.interval,
        severity: 'medium',
        category: 'conversion_opportunity',
        metricScope: 'acceptanceRate',
        title: `Acceptance bottleneck: ${campaign.name}`,
        description: `Acceptance rate is ${pct(acceptRate)} (below ${pct(INSIGHT_THRESHOLDS.acceptanceBottleneckMax)} demo threshold).`,
        suggestedAction:
          'Review audience relevance, targeting criteria, and connection request approach.',
        evidence: {
          kind: 'threshold_check',
          metricLabel: 'Acceptance rate',
          actualRate: acceptRate,
          thresholdRate: INSIGHT_THRESHOLDS.acceptanceBottleneckMax,
          denominatorLabel: 'invitations sent',
          denominatorCount: invites,
        },
        sampleSizeLabel: `${invites} invitations sent`,
        observationDate: ctx.interval.endDate,
        navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
        sortMagnitude: INSIGHT_THRESHOLDS.acceptanceBottleneckMax - acceptRate,
      })
    }
  }

  // 2. Healthy acceptance but low post-acceptance reply vs generic post-acceptance reply bottleneck
  const hasPostAcceptSample =
    accepted >= INSIGHT_THRESHOLDS.minAccepted && postAcceptReplyRate !== null
  const isLowPostAcceptReply =
    hasPostAcceptSample && postAcceptReplyRate < INSIGHT_THRESHOLDS.postAcceptReplyThreshold
  const isHealthyAcceptance =
    invites >= INSIGHT_THRESHOLDS.minInvitations &&
    acceptRate !== null &&
    (acceptRate >= INSIGHT_THRESHOLDS.healthyAcceptanceMin ||
      (portfolioAccept !== null && acceptRate >= portfolioAccept))

  if (isLowPostAcceptReply && isHealthyAcceptance) {
    suppressed.push({
      ruleId: 'POST_ACCEPT_REPLY_BOTTLENECK',
      campaignId: campaign.id,
      campaignName: campaign.name,
      reason: 'Consolidated into more specific HEALTHY_ACCEPT_LOW_REPLY insight',
    })
    insights.push({
      id: buildInsightId(
        'HEALTHY_ACCEPT_LOW_REPLY',
        campaign.id,
        'postAcceptanceReplyRate',
        ctx.interval,
      ),
      ruleId: 'HEALTHY_ACCEPT_LOW_REPLY',
      campaignId: campaign.id,
      campaignName: campaign.name,
      campaignStatus: campaign.status,
      dateRange: ctx.dateRange,
      interval: ctx.interval,
      severity: 'medium',
      category: 'conversion_opportunity',
      metricScope: 'postAcceptanceReplyRate',
      title: `Healthy acceptance, low replies: ${campaign.name}`,
      description: `Acceptance is relatively healthy (${pct(acceptRate!)}), while post-acceptance replies remain low (${pct(postAcceptReplyRate!)}, below ${pct(INSIGHT_THRESHOLDS.postAcceptReplyThreshold)} demo threshold).`,
      suggestedAction:
        'Consider reviewing opening-message relevance and follow-up content after connection acceptance.',
      evidence: {
        kind: 'threshold_check',
        metricLabel: 'Post-acceptance reply rate',
        actualRate: postAcceptReplyRate!,
        thresholdRate: INSIGHT_THRESHOLDS.postAcceptReplyThreshold,
        denominatorLabel: 'accepted invitations',
        denominatorCount: accepted,
        secondaryMetricLabel: 'Acceptance rate',
        secondaryActualRate: acceptRate!,
        secondaryThresholdRate: INSIGHT_THRESHOLDS.healthyAcceptanceMin,
        portfolioAcceptanceRate: portfolioAccept,
      },
      sampleSizeLabel: `${invites} invitations, ${accepted} accepted`,
      observationDate: ctx.interval.endDate,
      navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
      sortMagnitude: INSIGHT_THRESHOLDS.postAcceptReplyThreshold - postAcceptReplyRate!,
    })
  } else if (isLowPostAcceptReply) {
    insights.push({
      id: buildInsightId(
        'POST_ACCEPT_REPLY_BOTTLENECK',
        campaign.id,
        'postAcceptanceReplyRate',
        ctx.interval,
      ),
      ruleId: 'POST_ACCEPT_REPLY_BOTTLENECK',
      campaignId: campaign.id,
      campaignName: campaign.name,
      campaignStatus: campaign.status,
      dateRange: ctx.dateRange,
      interval: ctx.interval,
      severity: 'medium',
      category: 'conversion_opportunity',
      metricScope: 'postAcceptanceReplyRate',
      title: `Low post-acceptance replies: ${campaign.name}`,
      description: `Post-acceptance reply rate is ${pct(postAcceptReplyRate!)} (below ${pct(INSIGHT_THRESHOLDS.postAcceptReplyThreshold)} demo threshold).`,
      suggestedAction: 'Review opening-message relevance and follow-up content.',
      evidence: {
        kind: 'threshold_check',
        metricLabel: 'Post-acceptance reply rate',
        actualRate: postAcceptReplyRate!,
        thresholdRate: INSIGHT_THRESHOLDS.postAcceptReplyThreshold,
        denominatorLabel: 'accepted invitations',
        denominatorCount: accepted,
      },
      sampleSizeLabel: `${accepted} accepted invitations`,
      observationDate: ctx.interval.endDate,
      navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
      sortMagnitude: INSIGHT_THRESHOLDS.postAcceptReplyThreshold - postAcceptReplyRate!,
    })
  }

  // 3. Meeting conversion bottleneck (< 15%, >= 10 replied)
  if (replied >= INSIGHT_THRESHOLDS.minReplied && meetingRate !== null) {
    if (meetingRate < INSIGHT_THRESHOLDS.meetingConversionThreshold) {
      insights.push({
        id: buildInsightId(
          'MEETING_CONVERSION_BOTTLENECK',
          campaign.id,
          'meetingConversionRate',
          ctx.interval,
        ),
        ruleId: 'MEETING_CONVERSION_BOTTLENECK',
        campaignId: campaign.id,
        campaignName: campaign.name,
        campaignStatus: campaign.status,
        dateRange: ctx.dateRange,
        interval: ctx.interval,
        severity: 'medium',
        category: 'conversion_opportunity',
        metricScope: 'meetingConversionRate',
        title: `Meeting conversion bottleneck: ${campaign.name}`,
        description: `Meeting conversion rate is ${pct(meetingRate)} (below ${pct(INSIGHT_THRESHOLDS.meetingConversionThreshold)} demo threshold).`,
        suggestedAction:
          'Review conversation progression, qualification, and meeting invitation approach.',
        evidence: {
          kind: 'threshold_check',
          metricLabel: 'Meeting conversion rate',
          actualRate: meetingRate,
          thresholdRate: INSIGHT_THRESHOLDS.meetingConversionThreshold,
          denominatorLabel: 'replied prospects',
          denominatorCount: replied,
        },
        sampleSizeLabel: `${replied} replied prospects`,
        observationDate: ctx.interval.endDate,
        navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
        sortMagnitude: INSIGHT_THRESHOLDS.meetingConversionThreshold - meetingRate,
      })
    }
  }

  return { insights, suppressed }
}

/**
 * Generates an unread-reply operational attention item from eligible point-in-time snapshots.
 * Never emits for unavailable snapshots.
 */
export function evaluateUnreadReplies(
  campaign: CampaignAnalyticsSummary,
  ctx: RuleContext,
): CampaignInsight | null {
  const unreadObs = campaign.snapshots.unreadReplies
  if (!unreadObs.isAvailable || unreadObs.value === null || unreadObs.observationDate === null) {
    return null
  }

  const unread = unreadObs.value
  const isPausedWithUnread = campaign.status === 'paused' && unread > 0
  const meetsBacklogThreshold = unread >= INSIGHT_THRESHOLDS.unreadReplyBacklogMin

  if (!meetsBacklogThreshold && !isPausedWithUnread) {
    return null
  }

  const statusNote = isPausedWithUnread
    ? `Campaign is currently paused with ${unread} unread ${unread === 1 ? 'reply' : 'replies'}`
    : `${unread} unread replies awaiting review`

  return {
    id: buildInsightId('UNREAD_REPLIES_REVIEW', campaign.id, 'unreadReplies', ctx.interval),
    ruleId: 'UNREAD_REPLIES_REVIEW',
    campaignId: campaign.id,
    campaignName: campaign.name,
    campaignStatus: campaign.status,
    dateRange: ctx.dateRange,
    interval: ctx.interval,
    severity: isPausedWithUnread ? 'high' : 'medium',
    category: 'operational_attention',
    metricScope: 'unreadReplies',
    title: isPausedWithUnread
      ? `Paused campaign has unread replies: ${campaign.name}`
      : `Unread replies waiting: ${campaign.name}`,
    description: `${statusNote} (simulated snapshot as of ${unreadObs.observationDate}).`,
    suggestedAction:
      'Prioritize reviewing existing conversations before initiating additional outreach.',
    evidence: {
      kind: 'unread_snapshot',
      unreadReplies: unread,
      threshold: INSIGHT_THRESHOLDS.unreadReplyBacklogMin,
      observationDate: unreadObs.observationDate,
      campaignStatus: campaign.status,
      isPausedWithUnread,
    },
    sampleSizeLabel: `Snapshot as of ${unreadObs.observationDate}`,
    observationDate: unreadObs.observationDate,
    navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
    sortMagnitude: unread + (isPausedWithUnread ? 1000 : 0),
  }
}

/**
 * Consolidates insufficient-data explanations into at most one insight per campaign.
 */
export function evaluateInsufficientData(
  campaign: CampaignAnalyticsSummary,
  ctx: RuleContext,
): CampaignInsight | null {
  const skippedChecks: string[] = []
  const invites = campaign.currentTotals.invitationsSent
  const accepted = campaign.currentTotals.acceptedInvitations
  const replied = campaign.currentTotals.repliedProspects

  if (invites < INSIGHT_THRESHOLDS.minInvitations) {
    skippedChecks.push(`rate comparisons (${invites}/${INSIGHT_THRESHOLDS.minInvitations} invites)`)
  }
  if (accepted < INSIGHT_THRESHOLDS.minAccepted) {
    skippedChecks.push(`post-accept reply check (${accepted}/${INSIGHT_THRESHOLDS.minAccepted} accepted)`)
  }
  if (replied < INSIGHT_THRESHOLDS.minReplied) {
    skippedChecks.push(`meeting conversion check (${replied}/${INSIGHT_THRESHOLDS.minReplied} replies)`)
  }

  if (skippedChecks.length === 0) {
    return null
  }

  return {
    id: buildInsightId('INSUFFICIENT_DATA', campaign.id, 'multiple', ctx.interval),
    ruleId: 'INSUFFICIENT_DATA',
    campaignId: campaign.id,
    campaignName: campaign.name,
    campaignStatus: campaign.status,
    dateRange: ctx.dateRange,
    interval: ctx.interval,
    severity: 'info',
    category: 'insufficient_data',
    metricScope: 'multiple',
    title: `Limited sample size: ${campaign.name}`,
    description: `Some diagnostics were suppressed due to low volume: ${skippedChecks.join(', ')}.`,
    suggestedAction:
      'Allow additional outreach observations to accumulate before drawing performance conclusions.',
    evidence: {
      kind: 'insufficient_sample',
      invitationsSent: invites,
      acceptedInvitations: accepted,
      repliedProspects: replied,
      skippedChecks,
    },
    sampleSizeLabel: `${invites} invites, ${accepted} accepted, ${replied} replies`,
    observationDate: ctx.interval.endDate,
    navigationTarget: { type: 'campaign_drawer', campaignId: campaign.id },
    sortMagnitude: invites,
  }
}
