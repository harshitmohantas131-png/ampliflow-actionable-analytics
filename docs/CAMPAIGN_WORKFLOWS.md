# Campaign Workflows: Comparison Table, Detail Drawer & CSV Export

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 19, 2026  
**Layer:** Layer 6 — Campaign Comparison, Detail Drawer & Interactive Features

---

## 1. Campaign Comparison Architecture
- Source of truth: `dashboard.campaigns` (`CampaignAnalyticsSummary[]`) from `getDashboardAnalytics(campaigns, dateRange)`.
- Pure filtering and sorting implemented in `src/lib/analytics/campaignTable.ts` (`filterAndSortCampaigns`).
- Presented in `src/components/campaigns/CampaignComparison.tsx` using a semantic HTML `<table>` inside a keyboard-accessible horizontal scroll region (`role="region"`, `tabIndex={0}`).

## 2. Search, Status Filtering & Sorting
- **Search:** Case-insensitive, whitespace-trimmed matching against `campaign.name` and `campaign.targetPersona`.
- **Status Filter:** `All statuses`, `Active`, `Paused`, `Completed` (current demo metadata — historical counts remain visible for paused/completed campaigns).
- **Composition:** Search and status filter compose; `Reset filters` clears both while preserving the global date range.
- **Sorting:** Default `invitationsSent` descending; supports `name`, `invitationsSent`, `acceptanceRate`, `overallReplyRate`, `meetingsBooked`, and `replyRateChange`. Uses full-precision numeric values, places `null`/`unavailable` values **last** in either direction, and breaks ties deterministically by `campaign.id` asc.

## 3. Global vs. Table-Local State
- **Global (`dateRange`):** Updates KPIs, chart, funnel, snapshots, intelligence, campaign table, detail drawer, and CSV export.
- **Table-Local (`searchQuery`, `statusFilter`, `sortKey`, `sortDirection`):** Affects campaign table rows, matching count, and CSV export only — never modifies portfolio KPIs, charts, funnel, insights, or alerts.
- **Review State (`reviewedByPeriod`):** Period-isolated local session triage; unaffected by inspecting campaigns.

## 4. Campaign Detail Drawer & Insight Navigation
- Implemented in `src/components/campaigns/CampaignDetailDrawer.tsx`.
- Stores `selectedCampaignId` (not a stale campaign copy) so changing the global date range updates drawer metrics synchronously.
- Accessible modal (`role="dialog"`, `aria-modal="true"`, `Tab`/`Shift+Tab` focus trap, `Escape` dismissal, background `inert`, body scroll lock, safe focus restoration/fallback to `#main-content`).
- Opened from `CampaignComparison` table, `SmartInsights`, and `NeedsAttention` (using `navigationTarget.campaignId`) regardless of table-local filters.
- Displays campaign KPIs, campaign-scoped `OutreachChart` (`buildCampaignTimeSeries`), campaign `ConversionFunnel` (`buildConversionFunnel`), campaign snapshots with exact observation dates, and relevant findings filtered from the full portfolio intelligence output.

## 5. Alert Prioritization Refinement
- `compareAlerts` in `src/lib/analytics/insights.ts` orders `Needs Attention` alerts by:
  1. Severity (`high` → `medium` → `low` → `info`)
  2. Category priority group
  3. Comparable metric magnitude **only within equivalent `ruleId` types**
  4. Stable `campaignId` then `ruleId` tie-breaking

## 6. CSV Export Schema, Escaping & Safety
- Pure serializer `serializeCampaignsToCsv` in `src/lib/analytics/csvExport.ts`; browser downloader `downloadCsvFile` creates and revokes the object URL.
- Exports the **currently filtered and sorted campaign rows** under the active global date range (`ampliflow-campaigns-${startDate}_to_${endDate}.csv`). Disabled when `rows.length === 0`.
- **18 Columns:** `Campaign ID`, `Campaign name`, `Current status`, `Selected period start date`, `Selected period end date`, `Invitations sent`, `Accepted invitations`, `Replied prospects`, `Meetings booked`, `Acceptance rate (%)`, `Overall reply rate (%)`, `Post-acceptance reply rate (%)`, `Meeting conversion rate (%)`, `Reply-rate change (percentage points)`, `Pending invitations snapshot`, `Pending snapshot observation date`, `Unread replies snapshot`, `Unread snapshot observation date`.
- **Safety:** RFC-4180 escaping for commas, double quotes, and line breaks; formula-injection neutralization (`'${value}`) for unsafe text cells starting with `=`, `+`, `-`, `@`, `\t`, `\r`; legitimate signed numeric metrics (e.g., `-4.2`) remain unprefixed numbers; `null` values export as empty cells; valid `0` values export as `0`.

## 7. Known Limitations
- Simulated demo dataset only; no backend, LinkedIn API, or live campaign editing.
- Live browser visual verification and actual downloaded file inspection in Chrome remain pending manual human review.
