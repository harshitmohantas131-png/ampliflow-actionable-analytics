import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Info,
  Lightbulb,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { CampaignInsight, InsightCategory } from '@/lib/analytics'
import { formatRatePercent } from '@/lib/formatters'

export interface SmartInsightsProps {
  insights: readonly CampaignInsight[]
  initialVisibleCount?: number
  onInspectCampaign?: (campaignId: string, trigger?: HTMLButtonElement | null) => void
}

const CATEGORY_META: Record<
  InsightCategory,
  { label: string; variant: BadgeVariant; icon: typeof Info }
> = {
  declining_performance: { label: 'Decline', variant: 'critical', icon: TrendingDown },
  operational_attention: { label: 'Attention', variant: 'warning', icon: AlertTriangle },
  conversion_opportunity: { label: 'Opportunity', variant: 'warning', icon: Lightbulb },
  positive_performance: { label: 'Positive', variant: 'success', icon: TrendingUp },
  insufficient_data: { label: 'Low sample', variant: 'neutral', icon: Info },
}

const STRATEGIC_CATEGORIES: ReadonlySet<InsightCategory> = new Set([
  'positive_performance',
  'conversion_opportunity',
  'insufficient_data',
])

const STRATEGIC_ORDER: Record<InsightCategory, number> = {
  positive_performance: 1,
  conversion_opportunity: 2,
  insufficient_data: 3,
  declining_performance: 4,
  operational_attention: 5,
}

function EvidenceDetails({ insight }: { insight: CampaignInsight }) {
  const { evidence } = insight

  if (evidence.kind === 'strongest_benchmark') {
    return (
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] tabular-nums">
        <dt className="text-[var(--color-text-muted)]">Campaign reply rate</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {formatRatePercent(evidence.campaignReplyRate)}
        </dd>
        <dt className="text-[var(--color-text-muted)]">Portfolio benchmark</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {formatRatePercent(evidence.portfolioReplyRate)}
        </dd>
        <dt className="text-[var(--color-text-muted)]">Difference</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {evidence.differencePP > 0 ? '+' : ''}
          {evidence.differencePP.toFixed(1)} pp
        </dd>
        <dt className="text-[var(--color-text-muted)]">Sample size</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {evidence.invitationsSent} invites / {evidence.repliedProspects} replies
        </dd>
      </dl>
    )
  }

  if (evidence.kind === 'rate_comparison') {
    return (
      <ul className="space-y-1 text-[11px] tabular-nums">
        {evidence.items.map((item) => (
          <li key={item.metric} className="flex flex-wrap justify-between gap-2">
            <span className="text-[var(--color-text-muted)]">{item.label}</span>
            <span className="font-medium text-[var(--color-text-primary)]">
              {formatRatePercent(item.previousRate)} → {formatRatePercent(item.currentRate)} (
              {item.percentagePointChange > 0 ? '+' : ''}
              {item.percentagePointChange.toFixed(1)} pp)
            </span>
          </li>
        ))}
        <li className="flex flex-wrap justify-between gap-2">
          <span className="text-[var(--color-text-muted)]">Demo threshold</span>
          <span className="font-medium text-[var(--color-text-primary)]">
            ±{evidence.thresholdPP.toFixed(1)} pp
          </span>
        </li>
      </ul>
    )
  }

  if (evidence.kind === 'threshold_check') {
    return (
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] tabular-nums">
        <dt className="text-[var(--color-text-muted)]">{evidence.metricLabel}</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {formatRatePercent(evidence.actualRate)} (threshold {formatRatePercent(evidence.thresholdRate)})
        </dd>
        {evidence.secondaryMetricLabel && evidence.secondaryActualRate !== undefined ? (
          <>
            <dt className="text-[var(--color-text-muted)]">{evidence.secondaryMetricLabel}</dt>
            <dd className="text-right font-medium text-[var(--color-text-primary)]">
              {formatRatePercent(evidence.secondaryActualRate)}
            </dd>
          </>
        ) : null}
        <dt className="text-[var(--color-text-muted)]">Sample ({evidence.denominatorLabel})</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {evidence.denominatorCount}
        </dd>
      </dl>
    )
  }

  if (evidence.kind === 'unread_snapshot') {
    return (
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] tabular-nums">
        <dt className="text-[var(--color-text-muted)]">Unread replies</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {evidence.unreadReplies} (threshold ≥ {evidence.threshold})
        </dd>
        <dt className="text-[var(--color-text-muted)]">Campaign status</dt>
        <dd className="text-right font-medium capitalize text-[var(--color-text-primary)]">
          {evidence.campaignStatus}
        </dd>
        <dt className="text-[var(--color-text-muted)]">Observation date</dt>
        <dd className="text-right font-medium text-[var(--color-text-primary)]">
          {evidence.observationDate}
        </dd>
      </dl>
    )
  }

  return (
    <p className="text-[11px] text-[var(--color-text-secondary)]">
      Sample: {evidence.invitationsSent} invites, {evidence.acceptedInvitations} accepted,{' '}
      {evidence.repliedProspects} replies.
    </p>
  )
}

export function SmartInsights({
  insights,
  initialVisibleCount = 4,
  onInspectCampaign,
}: SmartInsightsProps) {
  const [showAll, setShowAll] = useState(false)
  const [includeOperationalAlerts, setIncludeOperationalAlerts] = useState(false)
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set())

  const toggleEvidence = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  // Differentiate strategic insights from operational/decline alerts shown in Needs Attention
  const strategicInsights = [...insights]
    .filter((i) => STRATEGIC_CATEGORIES.has(i.category))
    .sort((a, b) => STRATEGIC_ORDER[a.category] - STRATEGIC_ORDER[b.category])
  const alertOnlyCount = insights.length - strategicInsights.length

  const orderedPool = includeOperationalAlerts ? insights : strategicInsights
  const visibleInsights = showAll ? orderedPool : orderedPool.slice(0, initialVisibleCount)
  const hiddenCount = Math.max(0, orderedPool.length - initialVisibleCount)

  return (
    <Card id="smart-insights" className="min-w-0 scroll-mt-20">
      <CardHeader className="flex-wrap gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Smart Insights</CardTitle>
            <Badge variant="neutral" icon={<Lightbulb className="h-3 w-3" />}>
              Rule-based insights
            </Badge>
          </div>
          <CardDescription>
            {includeOperationalAlerts
              ? 'Showing all deterministic findings including operational alerts'
              : 'Strategic findings: top performers, positive trends, and conversion opportunities'}
          </CardDescription>
        </div>

        {alertOnlyCount > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={includeOperationalAlerts}
            onClick={() => setIncludeOperationalAlerts((prev) => !prev)}
          >
            {includeOperationalAlerts
              ? 'Strategic only'
              : `Include alerts (${alertOnlyCount})`}
          </Button>
        ) : null}
      </CardHeader>

      <CardContent>
        {insights.length === 0 ? (
          <div className="flex min-h-[120px] items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            No deterministic insights triggered for the selected period.
          </div>
        ) : orderedPool.length === 0 ? (
          <div className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            <p>All findings for this period are operational alerts shown in Needs Attention.</p>
            <Button variant="outline" size="sm" onClick={() => setIncludeOperationalAlerts(true)}>
              Show all findings ({insights.length})
            </Button>
          </div>
        ) : (
          <>
            <ul className="space-y-2.5" aria-label="Smart insights list">
              {visibleInsights.map((insight) => {
                const meta = CATEGORY_META[insight.category]
                const Icon = meta.icon
                const isExpanded = expandedIds.has(insight.id)

                return (
                  <li
                    key={insight.id}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                          {insight.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                          {insight.sampleSizeLabel}
                        </p>
                      </div>
                      <Badge variant={meta.variant} icon={<Icon className="h-3 w-3" />}>
                        {meta.label}
                      </Badge>
                    </div>

                    <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                      {insight.description}
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--color-text-primary)]">
                      <span className="font-medium">Next step:</span> {insight.suggestedAction}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-expanded={isExpanded}
                        onClick={() => toggleEvidence(insight.id)}
                        className="h-6 px-1.5 text-[11px]"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-3 w-3" aria-hidden="true" />
                            <span>Hide evidence</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3" aria-hidden="true" />
                            <span>Show evidence</span>
                          </>
                        )}
                      </Button>

                      {onInspectCampaign ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) =>
                            onInspectCampaign(
                              insight.navigationTarget.campaignId,
                              e.currentTarget,
                            )
                          }
                          aria-label={`Inspect ${insight.campaignName}`}
                          className="h-6 px-1.5 text-[11px] text-[var(--color-accent-text)]"
                        >
                          <span>Inspect campaign</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Button>
                      ) : null}
                    </div>

                    {isExpanded ? (
                      <div className="mt-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5">
                        <EvidenceDetails insight={insight} />
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>

            {hiddenCount > 0 ? (
              <div className="mt-3 flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  aria-expanded={showAll}
                  onClick={() => setShowAll((prev) => !prev)}
                >
                  {showAll ? 'Show less' : `Show more (${hiddenCount})`}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  )
}
