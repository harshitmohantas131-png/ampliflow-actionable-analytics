import { useState } from 'react'
import { AlertTriangle, ArrowRight, CheckCircle2, Eye, EyeOff, RotateCcw } from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { CampaignInsight, InsightSeverity } from '@/lib/analytics'
import { cn } from '@/lib/utils'

export interface NeedsAttentionProps {
  alerts: readonly CampaignInsight[]
  reviewedIds: readonly string[]
  initialVisibleCount?: number
  onMarkReviewed: (alertId: string) => void
  onUndoReviewed: (alertId: string) => void
  onResetReviewed: () => void
  onInspectCampaign?: (campaignId: string, trigger?: HTMLButtonElement | null) => void
}

const SEVERITY_BADGE: Record<InsightSeverity, { label: string; variant: BadgeVariant }> = {
  high: { label: 'High priority', variant: 'critical' },
  medium: { label: 'Medium', variant: 'warning' },
  low: { label: 'Low', variant: 'neutral' },
  info: { label: 'Info', variant: 'info' },
}

export function NeedsAttention({
  alerts,
  reviewedIds,
  initialVisibleCount = 3,
  onMarkReviewed,
  onUndoReviewed,
  onResetReviewed,
  onInspectCampaign,
}: NeedsAttentionProps) {
  const [showReviewed, setShowReviewed] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const reviewedSet = new Set(reviewedIds)
  const unreviewedAlerts = alerts.filter((a) => !reviewedSet.has(a.id))
  const reviewedAlerts = alerts.filter((a) => reviewedSet.has(a.id))
  const highPriorityUnreviewed = unreviewedAlerts.filter((a) => a.severity === 'high').length

  const fullList = showReviewed ? alerts : unreviewedAlerts
  const displayedAlerts = expanded ? fullList : fullList.slice(0, initialVisibleCount)
  const hiddenCount = Math.max(0, fullList.length - initialVisibleCount)

  return (
    <Card id="needs-attention" className="min-w-0 scroll-mt-20">
      <CardHeader className="flex-wrap gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Needs Attention</CardTitle>
            <Badge
              variant={unreviewedAlerts.length > 0 ? 'warning' : 'success'}
              icon={
                unreviewedAlerts.length > 0 ? (
                  <AlertTriangle className="h-3 w-3" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" />
                )
              }
            >
              {unreviewedAlerts.length} unreviewed
            </Badge>
            {highPriorityUnreviewed > 0 ? (
              <Badge variant="critical">
                {highPriorityUnreviewed} high priority
              </Badge>
            ) : null}
          </div>
          <span className="sr-only" aria-live="polite">
            {unreviewedAlerts.length} unreviewed attention alerts, {highPriorityUnreviewed} high priority
          </span>
          <CardDescription>
            Operational triage queue (local session only — does not alter analytics or live LinkedIn messages)
          </CardDescription>
        </div>

        {reviewedAlerts.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={showReviewed}
              onClick={() => setShowReviewed((prev) => !prev)}
            >
              {showReviewed ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide reviewed</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show reviewed ({reviewedAlerts.length})</span>
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onResetReviewed}
              aria-label="Reset reviewed alerts for this date range"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        ) : null}
      </CardHeader>

      <CardContent>
        {alerts.length === 0 ? (
          <div className="flex min-h-[120px] items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            No attention alerts triggered for the selected period.
          </div>
        ) : fullList.length === 0 ? (
          <div className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-4 text-center">
            <CheckCircle2 className="h-5 w-5 text-[var(--color-success)]" aria-hidden="true" />
            <p className="text-xs font-medium text-[var(--color-success)]">
              All {alerts.length} alerts reviewed for this period.
            </p>
            <Button variant="outline" size="sm" onClick={() => setShowReviewed(true)}>
              View reviewed items
            </Button>
          </div>
        ) : (
          <>
            <ul className="space-y-2.5" aria-label="Needs attention alerts">
              {displayedAlerts.map((alert) => {
                const isReviewed = reviewedSet.has(alert.id)
                const sev = SEVERITY_BADGE[alert.severity]

                return (
                  <li
                    key={alert.id}
                    className={cn(
                      'rounded-[var(--radius-md)] border p-3 transition-colors',
                      isReviewed
                        ? 'border-[var(--color-border)] bg-[var(--color-surface)] opacity-75'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)]',
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                          {alert.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                          {alert.campaignName} • {alert.sampleSizeLabel}
                        </p>
                      </div>
                      <Badge variant={isReviewed ? 'neutral' : sev.variant}>
                        {isReviewed ? 'Reviewed' : sev.label}
                      </Badge>
                    </div>

                    <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                      {alert.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] text-[var(--color-text-primary)] flex-1 min-w-[180px]">
                        <span className="font-medium">Action:</span> {alert.suggestedAction}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {onInspectCampaign ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) =>
                              onInspectCampaign(
                                alert.navigationTarget.campaignId,
                                e.currentTarget,
                              )
                            }
                            aria-label={`Inspect ${alert.campaignName} from alert`}
                          >
                            <span>Inspect</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </Button>
                        ) : null}

                        {isReviewed ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onUndoReviewed(alert.id)}
                            aria-label={`Undo review for ${alert.title}`}
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Undo</span>
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onMarkReviewed(alert.id)}
                            aria-label={`Mark ${alert.title} as reviewed`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mark reviewed</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            {hiddenCount > 0 ? (
              <div className="mt-3 flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((prev) => !prev)}
                >
                  {expanded
                    ? 'Show fewer alerts'
                    : `Show all ${fullList.length} alerts (${hiddenCount} more)`}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  )
}
