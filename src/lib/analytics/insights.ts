import { PRIORITY_GROUP_ORDER } from './insightConstants'
import {
  evaluateConversionOpportunities,
  evaluateDecliningPerformance,
  evaluateInsufficientData,
  evaluatePositiveTrend,
  evaluateStrongestCampaign,
  evaluateUnreadReplies,
  type RuleContext,
} from './insightRules'
import type {
  CampaignInsight,
  CampaignIntelligenceResult,
  SuppressedFinding,
} from './insightTypes'
import type { DashboardAnalytics } from './types'

const SEVERITY_ORDER: Record<CampaignInsight['severity'], number> = {
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
}

function compareInsights(a: CampaignInsight, b: CampaignInsight): number {
  const groupDiff = PRIORITY_GROUP_ORDER[a.category] - PRIORITY_GROUP_ORDER[b.category]
  if (groupDiff !== 0) return groupDiff

  const magDiff = b.sortMagnitude - a.sortMagnitude
  if (Math.abs(magDiff) > 1e-12) return magDiff

  const campaignDiff = a.campaignId.localeCompare(b.campaignId)
  if (campaignDiff !== 0) return campaignDiff

  return a.ruleId.localeCompare(b.ruleId)
}

/**
 * Needs Attention alert ordering:
 * 1. Severity (high -> medium -> low -> info)
 * 2. Category priority group
 * 3. Comparable metric magnitude ONLY within equivalent rule types
 * 4. Stable campaignId then ruleId tie-breaking
 */
function compareAlerts(a: CampaignInsight, b: CampaignInsight): number {
  const severityDiff = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
  if (severityDiff !== 0) return severityDiff

  const groupDiff = PRIORITY_GROUP_ORDER[a.category] - PRIORITY_GROUP_ORDER[b.category]
  if (groupDiff !== 0) return groupDiff

  if (a.ruleId === b.ruleId) {
    const magDiff = b.sortMagnitude - a.sortMagnitude
    if (Math.abs(magDiff) > 1e-12) return magDiff
  }

  const campaignDiff = a.campaignId.localeCompare(b.campaignId)
  if (campaignDiff !== 0) return campaignDiff

  return a.ruleId.localeCompare(b.ruleId)
}

/**
 * Pure public entry point for deterministic, rule-based campaign intelligence.
 * Does not mutate the supplied DashboardAnalytics model and has zero UI/browser dependencies.
 */
export function generateCampaignIntelligence(
  dashboard: DashboardAnalytics,
): CampaignIntelligenceResult {
  const ctx: RuleContext = {
    dateRange: dashboard.windows.dateRange,
    interval: dashboard.windows.current,
    portfolio: dashboard.portfolio,
  }

  const periodKey = `${ctx.dateRange}d:${ctx.interval.startDate}_${ctx.interval.endDate}`
  const insights: CampaignInsight[] = []
  const suppressed: SuppressedFinding[] = []

  // 1. Portfolio-level strongest campaign (at most 1)
  const strongest = evaluateStrongestCampaign(dashboard.campaigns, ctx)
  suppressed.push(...strongest.suppressed)
  if (strongest.insight) {
    insights.push(strongest.insight)
  }
  const strongestCampaignId = strongest.insight?.campaignId ?? null

  // 2. Per-campaign rules
  for (const campaign of dashboard.campaigns) {
    const decline = evaluateDecliningPerformance(campaign, ctx)
    suppressed.push(...decline.suppressed)
    if (decline.insight) insights.push(decline.insight)

    const positive = evaluatePositiveTrend(campaign, ctx, strongestCampaignId)
    suppressed.push(...positive.suppressed)
    if (positive.insight) insights.push(positive.insight)

    const opportunities = evaluateConversionOpportunities(campaign, ctx)
    suppressed.push(...opportunities.suppressed)
    insights.push(...opportunities.insights)

    const unreadAlert = evaluateUnreadReplies(campaign, ctx)
    if (unreadAlert) insights.push(unreadAlert)

    const insufficient = evaluateInsufficientData(campaign, ctx)
    if (insufficient) insights.push(insufficient)
  }

  insights.sort(compareInsights)

  // Needs Attention surfaces actionable alerts (declines, unread replies, conversion bottlenecks)
  const alerts = insights
    .filter(
      (item) =>
        item.category === 'declining_performance' ||
        item.category === 'operational_attention' ||
        item.category === 'conversion_opportunity',
    )
    .sort(compareAlerts)

  return {
    periodKey,
    windows: dashboard.windows,
    insights,
    alerts,
    suppressed,
    summary: {
      totalInsights: insights.length,
      totalAlerts: alerts.length,
      highPriorityAlerts: alerts.filter((a) => a.severity === 'high').length,
      positiveCount: insights.filter((i) => i.category === 'positive_performance').length,
      opportunityCount: insights.filter((i) => i.category === 'conversion_opportunity').length,
      insufficientDataCount: insights.filter((i) => i.category === 'insufficient_data').length,
    },
  }
}
