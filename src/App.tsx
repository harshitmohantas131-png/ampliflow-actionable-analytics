import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { CampaignComparison } from '@/components/campaigns/CampaignComparison'
import { ConversionFunnel } from '@/components/dashboard/ConversionFunnel'
import { DateRangeSelector } from '@/components/dashboard/DateRangeSelector'
import { KpiStrip } from '@/components/dashboard/KpiStrip'
import { NeedsAttention } from '@/components/dashboard/NeedsAttention'
import { OutreachChart } from '@/components/dashboard/OutreachChart'
import { SmartInsights } from '@/components/dashboard/SmartInsights'
import { SnapshotSummary } from '@/components/dashboard/SnapshotSummary'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/Badge'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { MOCK_CAMPAIGNS } from '@/data/mockCampaigns'
import {
  buildCampaignCsvFilename,
  buildCampaignTimeSeries,
  buildConversionFunnel,
  DEFAULT_CAMPAIGN_TABLE_QUERY,
  filterAndSortCampaigns,
  generateCampaignIntelligence,
  getDashboardAnalytics,
  serializeCampaignsToCsv,
  type Campaign,
  type CampaignTableQuery,
  type DateRangeDays,
} from '@/lib/analytics'
import { downloadCsvFile } from '@/lib/analytics/csvExport'
import { formatUtcInterval } from '@/lib/formatters'

// Lazy-load CampaignDetailDrawer because it is only needed on user interaction
const CampaignDetailDrawer = lazy(() =>
  import('@/components/campaigns/CampaignDetailDrawer').then((mod) => ({
    default: mod.CampaignDetailDrawer,
  })),
)

export interface DashboardViewProps {
  campaigns?: readonly Campaign[]
}

export function DashboardView({ campaigns = MOCK_CAMPAIGNS }: DashboardViewProps) {
  const [dateRange, setDateRange] = useState<DateRangeDays>(30)
  // Period-specific local demo review state: keyed by intelligence.periodKey
  const [reviewedByPeriod, setReviewedByPeriod] = useState<
    Readonly<Record<string, readonly string[]>>
  >({})
  // Table-local search, status filter, and sort state (never affects global KPIs/charts)
  const [tableQuery, setTableQuery] = useState<CampaignTableQuery>(DEFAULT_CAMPAIGN_TABLE_QUERY)
  // Selected campaign ID for CampaignDetailDrawer (derived from current global date range)
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null)
  const drawerTriggerRef = useRef<HTMLElement | null>(null)

  const dashboard = useMemo(
    () => getDashboardAnalytics(campaigns, dateRange),
    [campaigns, dateRange],
  )

  const intelligence = useMemo(
    () => generateCampaignIntelligence(dashboard),
    [dashboard],
  )

  const filteredTableRows = useMemo(
    () => filterAndSortCampaigns(dashboard.campaigns, tableQuery),
    [dashboard.campaigns, tableQuery],
  )

  const selectedCampaignSummary = useMemo(
    () => dashboard.campaigns.find((c) => c.id === selectedCampaignId) ?? null,
    [dashboard.campaigns, selectedCampaignId],
  )

  const selectedCampaignRaw = useMemo(
    () => campaigns.find((c) => c.id === selectedCampaignId) ?? null,
    [campaigns, selectedCampaignId],
  )

  const currentWindow = dashboard.windows.current

  const selectedCampaignTimeSeries = useMemo(
    () =>
      selectedCampaignRaw
        ? buildCampaignTimeSeries(selectedCampaignRaw, currentWindow)
        : [],
    [selectedCampaignRaw, currentWindow],
  )

  const selectedCampaignFunnel = useMemo(
    () =>
      selectedCampaignSummary
        ? buildConversionFunnel(selectedCampaignSummary.currentTotals)
        : [],
    [selectedCampaignSummary],
  )

  const selectedCampaignInsights = useMemo(
    () => intelligence.insights.filter((i) => i.campaignId === selectedCampaignId),
    [intelligence.insights, selectedCampaignId],
  )

  const activePeriodKey = intelligence.periodKey
  const reviewedIds = reviewedByPeriod[activePeriodKey] ?? []

  const handleMarkReviewed = (alertId: string) => {
    setReviewedByPeriod((prev) => {
      const current = prev[activePeriodKey] ?? []
      if (current.includes(alertId)) return prev
      return { ...prev, [activePeriodKey]: [...current, alertId] }
    })
  }

  const handleUndoReviewed = (alertId: string) => {
    setReviewedByPeriod((prev) => {
      const current = prev[activePeriodKey] ?? []
      return { ...prev, [activePeriodKey]: current.filter((id) => id !== alertId) }
    })
  }

  const handleResetReviewed = () => {
    setReviewedByPeriod((prev) => {
      const next = { ...prev }
      delete next[activePeriodKey]
      return next
    })
  }

  const handleInspectCampaign = (campaignId: string, trigger?: HTMLButtonElement | null) => {
    drawerTriggerRef.current = trigger ?? null
    setSelectedCampaignId(campaignId)
  }

  const handleTableQueryChange = (patch: Partial<CampaignTableQuery>) => {
    setTableQuery((prev) => ({ ...prev, ...patch }))
  }

  const handleResetTableFilters = () => {
    setTableQuery((prev) => ({
      ...prev,
      searchQuery: '',
      statusFilter: 'all',
    }))
  }

  const handleExportCsv = () => {
    if (filteredTableRows.length === 0) return
    const csv = serializeCampaignsToCsv(filteredTableRows, dashboard.windows.current)
    const filename = buildCampaignCsvFilename(dashboard.windows.current)
    downloadCsvFile(csv, filename)
  }

  const currentIntervalLabel = formatUtcInterval(dashboard.windows.current)
  const previousIntervalLabel = formatUtcInterval(dashboard.windows.previous)

  return (
    <>
      <AppShell
        dateRangeControl={
          <DateRangeSelector value={dateRange} onChange={setDateRange} />
        }
        externalModalOpen={selectedCampaignId !== null}
      >
        <ErrorBoundary>
          {/* 1. Dashboard Heading & Reporting Period */}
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
            {/* 2. KPI Summary */}
            <KpiStrip portfolio={dashboard.portfolio} dateRange={dateRange} />

            {/* 3. Outreach Performance Chart & Conversion Funnel */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="min-w-0 xl:col-span-7">
                <OutreachChart timeSeries={dashboard.timeSeries} dateRange={dateRange} />
              </div>
              <div className="min-w-0 xl:col-span-5">
                <ConversionFunnel funnel={dashboard.funnel} />
              </div>
            </div>

            {/* 4. Compact Operational Snapshots */}
            <SnapshotSummary snapshots={dashboard.portfolio.snapshots} />

            {/* 5. Needs Attention & Smart Insights */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="min-w-0 xl:col-span-6">
                <NeedsAttention
                  alerts={intelligence.alerts}
                  reviewedIds={reviewedIds}
                  onMarkReviewed={handleMarkReviewed}
                  onUndoReviewed={handleUndoReviewed}
                  onResetReviewed={handleResetReviewed}
                  onInspectCampaign={handleInspectCampaign}
                />
              </div>
              <div className="min-w-0 xl:col-span-6">
                <SmartInsights
                  insights={intelligence.insights}
                  onInspectCampaign={handleInspectCampaign}
                />
              </div>
            </div>

            {/* 6. Campaign Comparison Table */}
            <CampaignComparison
              totalCampaigns={dashboard.campaigns.length}
              rows={filteredTableRows}
              query={tableQuery}
              onQueryChange={handleTableQueryChange}
              onResetFilters={handleResetTableFilters}
              onExportCsv={handleExportCsv}
              onInspectCampaign={handleInspectCampaign}
            />
          </div>
        </ErrorBoundary>
      </AppShell>

      {selectedCampaignId !== null ? (
        <ErrorBoundary
          key={selectedCampaignId}
          onReset={() => setSelectedCampaignId(null)}
          fallbackTitle="Unable to load campaign details"
          fallbackMessage="The campaign detail view failed to load. Close it to return to the dashboard."
          fallbackActionLabel="Close drawer"
          className="fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 shadow-lg"
        >
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30"
              >
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-xs font-medium text-[var(--color-text-primary)] shadow-md">
                  Loading campaign details…
                </div>
              </div>
            }
          >
            <CampaignDetailDrawer
              open
              campaign={selectedCampaignSummary}
              dateRange={dateRange}
              interval={dashboard.windows.current}
              timeSeries={selectedCampaignTimeSeries}
              funnel={selectedCampaignFunnel}
              insights={selectedCampaignInsights}
              onClose={() => setSelectedCampaignId(null)}
              returnFocusRef={drawerTriggerRef}
            />
          </Suspense>
        </ErrorBoundary>
      ) : null}
    </>
  )
}

export function App() {
  return <DashboardView />
}

export default App
