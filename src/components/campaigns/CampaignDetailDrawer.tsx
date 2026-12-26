import { useEffect, useRef } from 'react'
import { Clock, Inbox, Lightbulb, MailQuestion, X } from 'lucide-react'
import { ConversionFunnel } from '@/components/dashboard/ConversionFunnel'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { OutreachChart } from '@/components/dashboard/OutreachChart'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type {
  CampaignAnalyticsSummary,
  CampaignInsight,
  CampaignStatus,
  DateInterval,
  DateRangeDays,
  FunnelStage,
  TimeSeriesPoint,
} from '@/lib/analytics'
import {
  formatCount,
  formatCountComparison,
  formatRateComparison,
  formatRatePercent,
  formatUtcDateFull,
  formatUtcInterval,
} from '@/lib/formatters'

export interface CampaignDetailDrawerProps {
  open: boolean
  campaign: CampaignAnalyticsSummary | null
  dateRange: DateRangeDays
  interval: DateInterval
  timeSeries: readonly TimeSeriesPoint[]
  funnel: readonly FunnelStage[]
  insights: readonly CampaignInsight[]
  onClose: () => void
  returnFocusRef: React.RefObject<HTMLElement | null>
}

const STATUS_BADGE: Record<CampaignStatus, { label: string; variant: BadgeVariant }> = {
  active: { label: 'Active', variant: 'success' },
  paused: { label: 'Paused', variant: 'warning' },
  completed: { label: 'Completed', variant: 'neutral' },
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function CampaignDetailDrawer({
  open,
  campaign,
  dateRange,
  interval,
  timeSeries,
  funnel,
  insights,
  onClose,
  returnFocusRef,
}: CampaignDetailDrawerProps) {
  const drawerRef = useRef<HTMLDivElement | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    if (open && campaign && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0
    }
  }, [open, campaign])

  useEffect(() => {
    if (open && campaign) {
      wasOpenRef.current = true
      closeBtnRef.current?.focus()
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose()
          return
        }
        if (event.key === 'Tab' && drawerRef.current) {
          const focusables = Array.from(
            drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
          ).filter((el) => el.offsetParent !== null || el === document.activeElement)
          if (focusables.length === 0) return

          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
      }

      window.addEventListener('keydown', handleKeyDown)
      return () => {
        document.body.style.overflow = prevOverflow
        window.removeEventListener('keydown', handleKeyDown)
      }
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false
      const target = returnFocusRef.current
      if (target && document.body.contains(target) && target.offsetParent !== null) {
        target.focus()
      } else {
        document.getElementById('main-content')?.focus()
      }
    }
  }, [open, campaign, onClose, returnFocusRef])

  if (!open || !campaign) {
    return null
  }

  const statusMeta = STATUS_BADGE[campaign.status]
  const comparisonContext = `vs. prev ${dateRange}d`
  const pending = campaign.snapshots.pendingInvitations
  const unread = campaign.snapshots.unreadReplies

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Campaign details: ${campaign.name}`}
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        ref={drawerRef}
        className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-[var(--color-bg)] shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
                {campaign.name}
              </h2>
              <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
              {campaign.targetPersona}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
              Last {dateRange} days: {formatUtcInterval(interval)} (UTC)
            </p>
          </div>

          <Button
            ref={closeBtnRef}
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close campaign details"
            className="shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Scrollable Content */}
        <div ref={scrollContainerRef} className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* 1. Performance KPIs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <MetricCard
              label="Invitations Sent"
              value={formatCount(campaign.currentTotals.invitationsSent)}
              delta={formatCountComparison(campaign.countComparisons.invitationsSent)}
              comparisonContext={comparisonContext}
              definition="Total connection invitations sent by this campaign in the selected UTC period."
              neutralDelta
            />
            <MetricCard
              label="Acceptance Rate"
              value={formatRatePercent(campaign.currentRates.acceptanceRate)}
              isUnavailable={campaign.currentRates.acceptanceRate === null}
              delta={formatRateComparison(campaign.rateComparisons.acceptanceRate)}
              comparisonContext={comparisonContext}
              definition="Accepted invitations divided by invitations sent for this campaign."
            />
            <MetricCard
              label="Overall Reply Rate"
              value={formatRatePercent(campaign.currentRates.overallReplyRate)}
              isUnavailable={campaign.currentRates.overallReplyRate === null}
              delta={formatRateComparison(campaign.rateComparisons.overallReplyRate)}
              comparisonContext={comparisonContext}
              definition="Unique replied prospects divided by invitations sent for this campaign."
            />
            <MetricCard
              label="Meetings Booked"
              value={formatCount(campaign.currentTotals.meetingsBooked)}
              delta={formatCountComparison(campaign.countComparisons.meetingsBooked)}
              comparisonContext={comparisonContext}
              definition="Meetings booked attributed to this campaign in the selected UTC period."
            />
          </div>

          {/* 2. Campaign-Specific Trend Chart */}
          <OutreachChart
            timeSeries={timeSeries}
            dateRange={dateRange}
            title={`${campaign.name} Trend`}
            description={`Daily UTC activity for this campaign only (${dateRange}-day window)`}
          />

          {/* 3. Campaign-Specific Conversion Funnel */}
          <ConversionFunnel funnel={funnel} />

          {/* 4. Campaign Point-in-Time Snapshots */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Campaign Snapshots</CardTitle>
                <CardDescription>Point-in-time counts (never summed across days)</CardDescription>
              </div>
              <Badge variant="neutral" icon={<Clock className="h-3 w-3" />}>
                Simulated
              </Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                <div className="flex items-start gap-2">
                  <MailQuestion className="mt-0.5 h-3.5 w-3.5 text-[var(--color-text-secondary)]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[var(--color-text-primary)]">
                      Pending Invitations
                    </p>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      {pending.observationDate
                        ? `As of ${formatUtcDateFull(pending.observationDate)}`
                        : 'No observation available'}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[var(--color-text-primary)]">
                  {pending.isAvailable && pending.value !== null
                    ? formatCount(pending.value)
                    : 'Unavailable'}
                </span>
              </div>

              <div className="flex items-start justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                <div className="flex items-start gap-2">
                  <Inbox className="mt-0.5 h-3.5 w-3.5 text-[var(--color-text-secondary)]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[var(--color-text-primary)]">
                      Unread Replies
                    </p>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      {unread.observationDate
                        ? `As of ${formatUtcDateFull(unread.observationDate)}`
                        : 'No observation available'}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[var(--color-text-primary)]">
                  {unread.isAvailable && unread.value !== null
                    ? formatCount(unread.value)
                    : 'Unavailable'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* 5. Campaign Intelligence Findings (from full portfolio engine) */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Rule-Based Findings</CardTitle>
                <CardDescription>
                  Findings evaluated against the full portfolio benchmark
                </CardDescription>
              </div>
              <Badge variant="neutral" icon={<Lightbulb className="h-3 w-3" />}>
                {insights.length}
              </Badge>
            </CardHeader>
            <CardContent>
              {insights.length === 0 ? (
                <p className="text-xs text-[var(--color-text-muted)]">
                  No rule-based findings triggered for this campaign in the selected period.
                </p>
              ) : (
                <ul className="space-y-2">
                  {insights.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs"
                    >
                      <p className="font-semibold text-[var(--color-text-primary)]">{item.title}</p>
                      <p className="mt-1 text-[var(--color-text-secondary)]">{item.description}</p>
                      <p className="mt-1 text-[var(--color-text-primary)]">
                        <span className="font-medium">Next step:</span> {item.suggestedAction}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
