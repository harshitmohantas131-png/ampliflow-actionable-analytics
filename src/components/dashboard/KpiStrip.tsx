import { MetricCard } from '@/components/dashboard/MetricCard'
import type { DateRangeDays, PortfolioAnalyticsSummary } from '@/lib/analytics'
import {
  formatCount,
  formatCountComparison,
  formatRateComparison,
  formatRatePercent,
} from '@/lib/formatters'

export interface KpiStripProps {
  portfolio: PortfolioAnalyticsSummary
  dateRange: DateRangeDays
}

export function KpiStrip({ portfolio, dateRange }: KpiStripProps) {
  const comparisonContext = `vs. prev ${dateRange}d`
  const { currentTotals, currentRates, countComparisons, rateComparisons } = portfolio

  return (
    <section
      aria-label="Key performance indicators"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <MetricCard
        label="Invitations Sent"
        value={formatCount(currentTotals.invitationsSent)}
        delta={formatCountComparison(countComparisons.invitationsSent)}
        comparisonContext={comparisonContext}
        definition="Total connection invitations sent across all campaigns in the selected UTC period. Volume growth is shown neutrally."
        neutralDelta
      />

      <MetricCard
        label="Acceptance Rate"
        value={formatRatePercent(currentRates.acceptanceRate)}
        isUnavailable={currentRates.acceptanceRate === null}
        delta={formatRateComparison(rateComparisons.acceptanceRate)}
        comparisonContext={comparisonContext}
        definition="Weighted acceptance rate: sum of accepted invitations divided by sum of invitations sent."
      />

      <MetricCard
        label="Overall Reply Rate"
        value={formatRatePercent(currentRates.overallReplyRate)}
        isUnavailable={currentRates.overallReplyRate === null}
        delta={formatRateComparison(rateComparisons.overallReplyRate)}
        comparisonContext={comparisonContext}
        definition="Weighted overall reply rate: sum of unique replied prospects divided by sum of invitations sent."
      />

      <MetricCard
        label="Meetings Booked"
        value={formatCount(currentTotals.meetingsBooked)}
        delta={formatCountComparison(countComparisons.meetingsBooked)}
        comparisonContext={comparisonContext}
        definition="Total meetings booked across all campaigns in the selected UTC period (simulated concept extension)."
      />
    </section>
  )
}

