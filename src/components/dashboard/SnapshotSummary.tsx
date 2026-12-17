import { Clock, Inbox, MailQuestion } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { PortfolioSnapshotMetric, PortfolioSnapshots } from '@/lib/analytics'
import { formatCount, formatUtcDateFull } from '@/lib/formatters'

export interface SnapshotSummaryProps {
  snapshots: PortfolioSnapshots
}

interface SnapshotRowProps {
  label: string
  description: string
  metric: PortfolioSnapshotMetric
  icon: typeof MailQuestion
}

function SnapshotItem({ label, description, metric, icon: Icon }: SnapshotRowProps) {
  const isUnavailable = metric.total === null
  const displayValue = isUnavailable ? 'Unavailable' : formatCount(metric.total!)

  return (
    <div className="flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <div
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
          aria-hidden="true"
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--color-text-primary)]">{label}</p>
          <p className="text-[11px] text-[var(--color-text-muted)]">{description}</p>
          {!metric.isComplete ? (
            <div className="mt-1.5">
              <Badge variant="warning">
                Partial ({metric.availableCampaigns}/{metric.totalCampaigns} campaigns)
              </Badge>
            </div>
          ) : null}
        </div>
      </div>

      <span
        className={
          isUnavailable
            ? 'text-xs font-medium text-[var(--color-text-muted)]'
            : 'text-lg font-semibold tabular-nums text-[var(--color-text-primary)]'
        }
      >
        {displayValue}
      </span>
    </div>
  )
}

export function SnapshotSummary({ snapshots }: SnapshotSummaryProps) {
  const asOfLabel = formatUtcDateFull(snapshots.referenceEndDate)

  return (
    <Card className="min-w-0">
      <CardHeader className="flex-wrap gap-2">
        <div className="min-w-0">
          <CardTitle>Operational Snapshots</CardTitle>
          <CardDescription>
            Point-in-time queue counts — not accumulated across period days
          </CardDescription>
        </div>
        <Badge variant="neutral" icon={<Clock className="h-3 w-3" />}>
          As of {asOfLabel}
        </Badge>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SnapshotItem
          label="Pending Invitations"
          description="Open sent invitations awaiting response"
          metric={snapshots.pendingInvitations}
          icon={MailQuestion}
        />
        <SnapshotItem
          label="Unread Replies"
          description="Conversations awaiting operator review"
          metric={snapshots.unreadReplies}
          icon={Inbox}
        />
      </CardContent>
    </Card>
  )
}

