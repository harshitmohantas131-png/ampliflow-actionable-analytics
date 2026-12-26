import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { FunnelStage } from '@/lib/analytics'
import { formatCount, formatRatePercent } from '@/lib/formatters'

export interface ConversionFunnelProps {
  funnel: readonly FunnelStage[]
}

const STAGE_BAR_COLORS: Record<FunnelStage['key'], string> = {
  invitationsSent: '#4F46E5',
  acceptedInvitations: '#6366F1',
  repliedProspects: '#15803D',
  meetingsBooked: '#0F766E',
}

export function ConversionFunnel({ funnel }: ConversionFunnelProps) {
  const initialCount = funnel[0]?.count ?? 0

  return (
    <Card className="min-w-0">
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>Conversion Funnel</CardTitle>
          <CardDescription>
            Simplified same-period outreach progression from invitations sent to booked meetings
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        {initialCount === 0 ? (
          <div className="flex min-h-[140px] items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            No funnel activity recorded in the selected period.
          </div>
        ) : (
          <ol className="space-y-3" aria-label="Four-stage conversion funnel">
            {funnel.map((stage, index) => {
              const widthPct = initialCount > 0 ? (stage.count / initialCount) * 100 : 0
              const stepConversion = formatRatePercent(stage.conversionFromPrevious)
              const overallConversion = formatRatePercent(stage.overallConversion)

              return (
                <li key={stage.key} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {stage.label}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 tabular-nums">
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        {formatCount(stage.count)}
                      </span>
                      {index > 0 ? (
                        <span className="text-[var(--color-text-secondary)]">
                          {stage.conversionFromPrevious === null
                            ? 'Unavailable from previous stage'
                            : `${stepConversion} from previous stage`}
                        </span>
                      ) : (
                        <span className="text-[var(--color-text-muted)]">100.0% baseline</span>
                      )}
                      {index > 0 && stage.dropOffCount > 0 ? (
                        <span className="text-[11px] text-[var(--color-text-muted)]">
                          ({formatCount(stage.dropOffCount)} drop-off)
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div
                    className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-bg-subtle)]"
                    role="progressbar"
                    aria-label={`${stage.label}: ${formatCount(stage.count)} (${overallConversion} of baseline)`}
                    aria-valuenow={stage.count}
                    aria-valuemin={0}
                    aria-valuemax={initialCount}
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-150"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: STAGE_BAR_COLORS[stage.key],
                      }}
                    />
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}

