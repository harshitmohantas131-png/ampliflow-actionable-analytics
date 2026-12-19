import type { CampaignAnalyticsSummary, DateInterval } from './types'

export const CSV_HEADERS = [
  'Campaign ID',
  'Campaign name',
  'Current status',
  'Selected period start date',
  'Selected period end date',
  'Invitations sent',
  'Accepted invitations',
  'Replied prospects',
  'Meetings booked',
  'Acceptance rate (%)',
  'Overall reply rate (%)',
  'Post-acceptance reply rate (%)',
  'Meeting conversion rate (%)',
  'Reply-rate change (percentage points)',
  'Pending invitations snapshot',
  'Pending snapshot observation date',
  'Unread replies snapshot',
  'Unread snapshot observation date',
] as const

const FORMULA_INJECTION_REGEX = /^[=+\-@\t\r]/

/**
 * Escapes a text cell per RFC-4180 and neutralizes spreadsheet formula injection.
 */
export function escapeCsvTextCell(value: string): string {
  const safe = FORMULA_INJECTION_REGEX.test(value) ? `'${value}` : value
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

/**
 * Formats a numeric cell cleanly without formula-injection prefixing.
 * Preserves legitimate signed numeric values (e.g. -4.2) and valid zeroes.
 * Returns empty string for null/undefined/non-finite values.
 */
function formatCsvNumber(value: number | null, decimals?: number): string {
  if (value === null || !Number.isFinite(value)) {
    return ''
  }
  if (decimals === undefined) {
    return String(value)
  }
  const threshold = 0.5 * Math.pow(10, -decimals)
  const clean = Math.abs(value) < threshold ? 0 : value
  return clean.toFixed(decimals)
}

function formatCsvRatePercent(rate: number | null): string {
  return rate === null ? '' : formatCsvNumber(rate * 100, 1)
}

/**
 * Pure RFC-4180 CSV serializer for the filtered and sorted campaign dataset.
 * Rates are exported as percentages (0–100) matching the column headers.
 */
export function serializeCampaignsToCsv(
  campaigns: readonly CampaignAnalyticsSummary[],
  interval: DateInterval,
): string {
  const rows: string[] = [CSV_HEADERS.map(escapeCsvTextCell).join(',')]

  for (const c of campaigns) {
    const replyDelta =
      c.rateComparisons.overallReplyRate.status === 'calculable'
        ? c.rateComparisons.overallReplyRate.percentagePointChange
        : null

    const cells: string[] = [
      escapeCsvTextCell(c.id),
      escapeCsvTextCell(c.name),
      escapeCsvTextCell(c.status),
      escapeCsvTextCell(interval.startDate),
      escapeCsvTextCell(interval.endDate),
      formatCsvNumber(c.currentTotals.invitationsSent),
      formatCsvNumber(c.currentTotals.acceptedInvitations),
      formatCsvNumber(c.currentTotals.repliedProspects),
      formatCsvNumber(c.currentTotals.meetingsBooked),
      formatCsvRatePercent(c.currentRates.acceptanceRate),
      formatCsvRatePercent(c.currentRates.overallReplyRate),
      formatCsvRatePercent(c.currentRates.postAcceptanceReplyRate),
      formatCsvRatePercent(c.currentRates.meetingConversionRate),
      formatCsvNumber(replyDelta, 1),
      formatCsvNumber(c.snapshots.pendingInvitations.value),
      escapeCsvTextCell(c.snapshots.pendingInvitations.observationDate ?? ''),
      formatCsvNumber(c.snapshots.unreadReplies.value),
      escapeCsvTextCell(c.snapshots.unreadReplies.observationDate ?? ''),
    ]

    rows.push(cells.join(','))
  }

  return rows.join('\r\n')
}

export function buildCampaignCsvFilename(interval: DateInterval): string {
  return `ampliflow-campaigns-${interval.startDate}_to_${interval.endDate}.csv`
}

/**
 * Triggers a client-side browser download for generated CSV content and revokes the object URL.
 */
export function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
