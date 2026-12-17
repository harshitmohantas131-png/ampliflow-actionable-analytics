import { useMemo, useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { ConversionFunnel } from '@/components/dashboard/ConversionFunnel'
import { DateRangeSelector } from '@/components/dashboard/DateRangeSelector'
import { KpiStrip } from '@/components/dashboard/KpiStrip'
import { OutreachChart } from '@/components/dashboard/OutreachChart'
import { SnapshotSummary } from '@/components/dashboard/SnapshotSummary'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/Badge'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { MOCK_CAMPAIGNS } from '@/data/mockCampaigns'
import { getDashboardAnalytics, type Campaign, type DateRangeDays } from '@/lib/analytics'
import { formatUtcInterval } from '@/lib/formatters'

export interface DashboardViewProps {
  campaigns?: readonly Campaign[]
}

export function DashboardView({ campaigns = MOCK_CAMPAIGNS }: DashboardViewProps) {
  const [dateRange, setDateRange] = useState<DateRangeDays>(30)

  const dashboard = useMemo(
    () => getDashboardAnalytics(campaigns, dateRange),
    [campaigns, dateRange],
  )

  const currentIntervalLabel = formatUtcInterval(dashboard.windows.current)
  const previousIntervalLabel = formatUtcInterval(dashboard.windows.previous)

  return (
    <AppShell
      dateRangeControl={
        <DateRangeSelector value={dateRange} onChange={setDateRange} />
      }
    >
      <ErrorBoundary>
        {/* Page Heading & UTC Date Interval Context */}
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-2xl">
              Campaign Analytics
            </h1>
            <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
              Last {dateRange} days: {currentIntervalLabel}{' '}
              <span className="text-[var(--color-text-muted)]">
                (Dataset end date • Compared to {previousIntervalLabel})
              </span>
            </p>
          </div>

          <Badge
            variant="info"
            icon={<FlaskConical className="h-3 w-3" />}
            className="self-start sm:hidden"
          >
            Unofficial Concept • Demo Data
          </Badge>
        </div>

        <div className="space-y-4">
          {/* 1. Primary KPI Cards (4 across on xl+, 2 on sm/md/lg, 1 on <640px) */}
          <KpiStrip portfolio={dashboard.portfolio} dateRange={dateRange} />

          {/* 2. Side-by-Side Chart & Funnel on xl+ (7 / 5 split), stacked on smaller screens */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="min-w-0 xl:col-span-7">
              <OutreachChart timeSeries={dashboard.timeSeries} dateRange={dateRange} />
            </div>
            <div className="min-w-0 xl:col-span-5">
              <ConversionFunnel funnel={dashboard.funnel} />
            </div>
          </div>

          {/* 3. Compact Point-in-Time Snapshot Summary Cards (2-up on sm+) */}
          <SnapshotSummary snapshots={dashboard.portfolio.snapshots} />
        </div>
      </ErrorBoundary>
    </AppShell>
  )
}

export function App() {
  return <DashboardView />
}

export default App
