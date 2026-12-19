import { useState } from 'react'
import { Table } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { DateRangeDays, TimeSeriesPoint } from '@/lib/analytics'
import { formatCount, formatUtcDateFull, formatUtcDateShort } from '@/lib/formatters'
import { cn } from '@/lib/utils'

export interface OutreachChartProps {
  timeSeries: readonly TimeSeriesPoint[]
  dateRange: DateRangeDays
  title?: string
  description?: string
}

type SeriesKey = 'invitationsSent' | 'acceptedInvitations' | 'repliedProspects'

interface SeriesConfig {
  key: SeriesKey
  label: string
  color: string
}

const SERIES_CONFIG: readonly SeriesConfig[] = [
  { key: 'invitationsSent', label: 'Invitations sent', color: '#4F46E5' },
  { key: 'acceptedInvitations', label: 'Accepted invitations', color: '#15803D' },
  { key: 'repliedProspects', label: 'Replied prospects', color: '#B45309' },
] as const

interface ChartTooltipPayloadItem {
  dataKey?: string
  name?: string
  value?: number
  color?: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: readonly ChartTooltipPayloadItem[]
  label?: string
}

function CustomChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !label) {
    return null
  }

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 shadow-[var(--shadow-sm)]">
      <p className="mb-1.5 text-xs font-semibold text-[var(--color-text-primary)]">
        {formatUtcDateFull(label)}
      </p>
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-medium tabular-nums text-[var(--color-text-primary)]">
              {typeof entry.value === 'number' ? formatCount(entry.value) : '—'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function OutreachChart({
  timeSeries,
  dateRange,
  title = 'Outreach Performance',
  description,
}: OutreachChartProps) {
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    invitationsSent: true,
    acceptedInvitations: true,
    repliedProspects: true,
  })
  const [showDataTable, setShowDataTable] = useState(false)

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const hasAnyActivity = timeSeries.some(
    (p) => p.invitationsSent > 0 || p.acceptedInvitations > 0 || p.repliedProspects > 0,
  )
  const anySeriesVisible = Object.values(visibleSeries).some(Boolean)

  // Sensible tick density per range so 90-day labels never collide
  const tickInterval = dateRange === 7 ? 0 : dateRange === 30 ? 4 : 13

  return (
    <Card className="min-w-0">
      <CardHeader className="flex-wrap gap-3">
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            {description ?? `Daily UTC activity across all campaigns (${dateRange}-day window)`}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Toggle chart series" className="flex flex-wrap gap-1.5">
            {SERIES_CONFIG.map((series) => {
              const active = visibleSeries[series.key]
              return (
                <button
                  key={series.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSeries(series.key)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer',
                    active
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] opacity-70',
                  )}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? series.color : '#94A3B8' }}
                    aria-hidden="true"
                  />
                  <span>{series.label}</span>
                </button>
              )
            })}
          </div>

          <Button
            variant="ghost"
            size="sm"
            aria-expanded={showDataTable}
            aria-controls="outreach-chart-data-table"
            onClick={() => setShowDataTable((prev) => !prev)}
          >
            <Table className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showDataTable ? 'Hide table' : 'Data table'}</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {!hasAnyActivity ? (
          <div className="flex h-[240px] items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            No outreach activity recorded in this {dateRange}-day UTC period.
          </div>
        ) : !anySeriesVisible ? (
          <div className="flex h-[240px] items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-4 text-center text-xs text-[var(--color-text-muted)]">
            All chart series are hidden. Select a series above to display trends.
          </div>
        ) : (
          <div className="h-[240px] w-full min-w-0 sm:h-[260px]" aria-label="Daily outreach performance line chart">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart
                data={[...timeSeries]}
                margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
              >
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatUtcDateShort}
                  interval={tickInterval}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  minTickGap={16}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <RechartsTooltip content={<CustomChartTooltip />} />
                {SERIES_CONFIG.map((series) =>
                  visibleSeries[series.key] ? (
                    <Line
                      key={series.key}
                      type="linear"
                      dataKey={series.key}
                      name={series.label}
                      stroke={series.color}
                      strokeWidth={2}
                      dot={dateRange === 7 ? { r: 2.5 } : false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                  ) : null,
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Accessible tabular alternative for screen readers & exact inspection */}
        {showDataTable ? (
          <div
            id="outreach-chart-data-table"
            className="mt-4 max-h-60 overflow-auto rounded-[var(--radius-md)] border border-[var(--color-border)]"
          >
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-[var(--color-bg)] text-[var(--color-text-secondary)]">
                <tr className="border-b border-[var(--color-border)]">
                  <th scope="col" className="px-3 py-2 font-medium">UTC Date</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Invitations Sent</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Accepted</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Replied</th>
                  <th scope="col" className="px-3 py-2 font-medium text-right">Meetings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-surface)]">
                {timeSeries.map((point) => (
                  <tr key={point.date}>
                    <td className="px-3 py-1.5 font-medium text-[var(--color-text-primary)] whitespace-nowrap">
                      {point.date}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {formatCount(point.invitationsSent)}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {formatCount(point.acceptedInvitations)}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {formatCount(point.repliedProspects)}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {formatCount(point.meetingsBooked)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
