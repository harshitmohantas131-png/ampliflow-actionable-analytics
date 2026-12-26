import { ArrowDown, ArrowUp, ArrowUpDown, Download, RotateCcw, Search, X } from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import type {
  CampaignAnalyticsSummary,
  CampaignSortKey,
  CampaignStatus,
  CampaignStatusFilter,
  CampaignTableQuery,
} from '@/lib/analytics'
import {
  formatCount,
  formatRateComparison,
  formatRatePercent,
} from '@/lib/formatters'
import { cn } from '@/lib/utils'

export interface CampaignComparisonProps {
  totalCampaigns: number
  rows: readonly CampaignAnalyticsSummary[]
  query: CampaignTableQuery
  onQueryChange: (patch: Partial<CampaignTableQuery>) => void
  onResetFilters: () => void
  onExportCsv: () => void
  onInspectCampaign: (campaignId: string, trigger?: HTMLButtonElement | null) => void
}

const STATUS_BADGE: Record<CampaignStatus, { label: string; variant: BadgeVariant }> = {
  active: { label: 'Active', variant: 'success' },
  paused: { label: 'Paused', variant: 'warning' },
  completed: { label: 'Completed', variant: 'neutral' },
}

const STATUS_FILTERS: readonly { value: CampaignStatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
]

interface SortHeaderProps {
  label: string
  sortKey: CampaignSortKey
  activeKey: CampaignSortKey
  direction: 'asc' | 'desc'
  align?: 'left' | 'right'
  onSort: (key: CampaignSortKey) => void
}

function SortHeader({
  label,
  sortKey,
  activeKey,
  direction,
  align = 'left',
  onSort,
}: SortHeaderProps) {
  const isActive = activeKey === sortKey
  const ariaSort = isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'
  const SortIcon = !isActive ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        'whitespace-nowrap px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]',
        align === 'right' ? 'text-right' : 'text-left',
      )}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          'inline-flex items-center gap-1 cursor-pointer hover:text-[var(--color-text-primary)]',
          align === 'right' && 'flex-row-reverse',
        )}
      >
        <span>{label}</span>
        <SortIcon
          className={cn(
            'h-3 w-3 shrink-0',
            isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]',
          )}
          aria-hidden="true"
        />
      </button>
    </th>
  )
}

export function CampaignComparison({
  totalCampaigns,
  rows,
  query,
  onQueryChange,
  onResetFilters,
  onExportCsv,
  onInspectCampaign,
}: CampaignComparisonProps) {
  const hasFilters = query.searchQuery.trim().length > 0 || query.statusFilter !== 'all'

  const handleSort = (key: CampaignSortKey) => {
    if (query.sortKey === key) {
      onQueryChange({ sortDirection: query.sortDirection === 'asc' ? 'desc' : 'asc' })
    } else {
      onQueryChange({
        sortKey: key,
        sortDirection: key === 'name' ? 'asc' : 'desc',
      })
    }
  }

  return (
    <Card id="campaigns" className="min-w-0 scroll-mt-20">
      <CardHeader className="flex-wrap gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Campaign Comparison</CardTitle>
            <Badge variant="neutral" aria-live="polite">
              Showing {rows.length} of {totalCampaigns} campaigns
            </Badge>
          </div>
          <CardDescription>
            Table-local search, status filter, and sorting — does not affect portfolio KPIs. Status
            reflects current demo metadata.
          </CardDescription>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={rows.length === 0}
          onClick={onExportCsv}
          title={
            rows.length === 0
              ? 'No matching campaigns to export'
              : 'Export filtered and sorted campaign rows as CSV'
          }
          aria-label={
            rows.length === 0
              ? 'Export CSV disabled because no campaigns match filters'
              : `Export ${rows.length} campaigns to CSV`
          }
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </Button>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Search & Status Filters */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query.searchQuery}
              onChange={(e) => onQueryChange({ searchQuery: e.target.value })}
              placeholder="Search campaign or persona..."
              aria-label="Search campaigns"
              className="pl-8 pr-8 text-xs"
            />
            {query.searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => onQueryChange({ searchQuery: '' })}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter campaigns by status"
              className="inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-0.5"
            >
              {STATUS_FILTERS.map((item) => {
                const active = query.statusFilter === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onQueryChange({ statusFilter: item.value })}
                    className={cn(
                      'rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                      active
                        ? 'bg-[var(--color-surface)] text-[var(--color-text-primary)] shadow-[var(--shadow-xs)] border border-[var(--color-border)]'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-transparent',
                    )}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            {hasFilters ? (
              <Button variant="ghost" size="sm" onClick={onResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </Button>
            ) : null}
          </div>
        </div>

        {/* Table / Empty State */}
        {rows.length === 0 ? (
          <div className="flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-6 text-center">
            <p className="text-sm font-medium text-[var(--color-text-primary)]">
              No campaigns match your current filters.
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Try adjusting your search term or status filter.
            </p>
            {hasFilters ? (
              <Button variant="outline" size="sm" onClick={onResetFilters}>
                Reset filters
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-1.5">
            <p className="text-[11px] text-[var(--color-text-muted)] lg:hidden">
              Scroll horizontally to view all campaign columns.
            </p>
            <div
              role="region"
              aria-label="Scrollable campaign comparison table"
              tabIndex={0}
              className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
            >
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
                <tr>
                  <SortHeader
                    label="Campaign"
                    sortKey="name"
                    activeKey={query.sortKey}
                    direction={query.sortDirection}
                    onSort={handleSort}
                  />
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]"
                  >
                    Status
                  </th>
                  <SortHeader
                    label="Invitations sent"
                    sortKey="invitationsSent"
                    activeKey={query.sortKey}
                    direction={query.sortDirection}
                    align="right"
                    onSort={handleSort}
                  />
                  <SortHeader
                    label="Acceptance rate"
                    sortKey="acceptanceRate"
                    activeKey={query.sortKey}
                    direction={query.sortDirection}
                    align="right"
                    onSort={handleSort}
                  />
                  <SortHeader
                    label="Overall reply rate"
                    sortKey="overallReplyRate"
                    activeKey={query.sortKey}
                    direction={query.sortDirection}
                    align="right"
                    onSort={handleSort}
                  />
                  <SortHeader
                    label="Meetings booked"
                    sortKey="meetingsBooked"
                    activeKey={query.sortKey}
                    direction={query.sortDirection}
                    align="right"
                    onSort={handleSort}
                  />
                  <SortHeader
                    label="Reply-rate change"
                    sortKey="replyRateChange"
                    activeKey={query.sortKey}
                    direction={query.sortDirection}
                    align="right"
                    onSort={handleSort}
                  />
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]"
                  >
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
                {rows.map((campaign) => {
                  const statusMeta = STATUS_BADGE[campaign.status]
                  const replyDelta = formatRateComparison(
                    campaign.rateComparisons.overallReplyRate,
                  )
                  const deltaVariant: BadgeVariant =
                    replyDelta.direction === 'up'
                      ? 'success'
                      : replyDelta.direction === 'down'
                        ? 'critical'
                        : 'neutral'

                  return (
                    <tr
                      key={campaign.id}
                      className="hover:bg-[var(--color-surface-hover)] transition-colors"
                    >
                      <td className="px-3 py-2.5">
                        <div className="min-w-[160px]">
                          <p className="font-semibold text-[var(--color-text-primary)]">
                            {campaign.name}
                          </p>
                          <p className="text-[11px] text-[var(--color-text-muted)]">
                            {campaign.targetPersona}
                          </p>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium tabular-nums text-[var(--color-text-primary)]">
                        {formatCount(campaign.currentTotals.invitationsSent)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[var(--color-text-primary)]">
                        {formatRatePercent(campaign.currentRates.acceptanceRate)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[var(--color-text-primary)]">
                        {formatRatePercent(campaign.currentRates.overallReplyRate)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium tabular-nums text-[var(--color-text-primary)]">
                        {formatCount(campaign.currentTotals.meetingsBooked)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Badge variant={deltaVariant}>
                          <span className="tabular-nums">{replyDelta.text}</span>
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => onInspectCampaign(campaign.id, e.currentTarget)}
                          aria-label={`Inspect ${campaign.name}`}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
