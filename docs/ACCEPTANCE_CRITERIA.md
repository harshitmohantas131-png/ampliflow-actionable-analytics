# Acceptance Criteria: Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 17, 2026

---

## 1. Product Requirements
- **AC-001:** Dashboard loads cleanly in the browser with no runtime errors and displays the application shell, KPI strip, performance chart, conversion funnel, Needs Attention panel, insights, and campaign comparison table.
- **AC-002:** Global date-range selector supports `7d`, `30d`, and `90d` presets and updates all dependent analytics sections (KPI strip, chart, conversion funnel, campaign table, drawer, insights, Needs Attention, and CSV export) synchronously.
- **AC-003:** Interface prominently displays an **"Unofficial Concept • Simulated Demo Data"** badge and documentation makes no unsupported claims about Ampliflow's internal production formulas or missing features.

## 2. Analytics Correctness
- **AC-004:** Dataset includes at least 6 distinct campaigns (with `status` explicitly modeled as current demo metadata) and 180 consecutive UTC calendar days of deterministic historical records anchored to fixed reference date `D_max`, enabling non-overlapping equivalent `90d` current and `90d` previous periods (`[D_max-(N-1), D_max]` vs. `[D_max-(2N-1), D_max-N]`).
- **AC-005:** Every daily record and aggregated period strictly satisfies the simplified same-period funnel invariant `Meetings Booked <= Replied Prospects <= Accepted Invitations <= Invitations Sent`, aggregated from the same simulated population.
- **AC-006:** Rates use exact weighted aggregate formulas (aggregate numerators divided by aggregate denominators, never unweighted averages of campaign rates):
  - Acceptance Rate = `sum(Accepted) / sum(Invitations Sent)`
  - Overall Reply Rate = `sum(Replied) / sum(Invitations Sent)`
  - Post-Acceptance Reply Rate = `sum(Replied) / sum(Accepted)`
  - Meeting Conversion Rate = `sum(Meetings Booked) / sum(Replied)`
- **AC-007:** Count-based period comparisons display percentage change (`%`) when `prev > 0`, `New` / `No baseline` when `prev === 0 && curr > 0`, and `No activity` when `prev === 0 && curr === 0`. Rate-based comparisons display percentage-point change (`pp`) **only** when both current and previous rates are defined; otherwise unavailable (`—`).
- **AC-008:** Point-in-time snapshot metrics (`Pending Invitations`, `Unread Replies`) use the **latest available observation at or before the period end date** (`<= endDate`), are marked unavailable (`—`) if no observation exists on or before `endDate`, and are **never** summed across daily records.
- **AC-009:** Zero-denominator rates return `null` and display as **Unavailable** (`—`) rather than `0.0%`, `NaN`, or `Infinity`; missing activity days within a period are normalized to `0` for flow metrics.
- **AC-010:** All dashboard sections (KPIs, charts, funnel, table, drawer, insights, Needs Attention, CSV export) compute values from the same `src/lib/analytics/` source of truth.

## 3. Visual Design
- **AC-011:** Typography uses tabular numerals (`tabular-nums`) for all KPI values, deltas, and table numbers so columns align vertically.
- **AC-012:** Semantic colors consistently distinguish positive deltas, neutral states, warnings, and high-priority attention alerts without relying on color alone (paired with icons or labels).
- **AC-013:** Layout avoids decorative clutter (no glassmorphism, excessive gradients, or nested card-in-card bloat) and keeps the KPI strip + core workspace visible near/above the fold on `1280px+` desktop viewports.

## 4. User Interactions
- **AC-014:** Campaign comparison table supports real-time text search and status filtering (`All`, `Active`, `Paused`, `Completed`) **scoped locally to the table** (not altering global KPIs, chart, or funnel), plus ascending/descending sorting affecting row ordering only.
- **AC-015:** Clicking a campaign row (or an insight/alert action) opens the Campaign Detail Drawer displaying that campaign's KPIs, mini funnel, daily trend, and rule-based recommendations under the **global date range** (even if table-local filters change).
- **AC-016:** Needs Attention alerts support marking an item as "Reviewed" in local demo state using **stable, period-specific identifiers** (`${ruleId}:${campaignId}:${dateRange}`), preserving reviewed state per date range with a reset control.
- **AC-017:** Outreach performance chart supports toggling series visibility via interactive legends and displays formatted values on hover/focus tooltips.
- **AC-018:** "Export CSV" downloads a valid, RFC-4180 escaped `.csv` file matching the **currently filtered and sorted campaign table dataset** for the **active global date range**.

## 5. Responsiveness
- **AC-019:** Desktop (`>= 1280px`), tablet (`768px – 1279px`), and mobile (`< 768px`) layouts render with zero unintended horizontal page overflow.
- **AC-020:** Mobile viewports (`< 768px`) provide a functional mobile navigation drawer/menu and a full-width Campaign Detail Drawer.

## 6. Accessibility
- **AC-021:** All interactive controls (buttons, date-range tabs, search input, filters, sort headers, table rows, drawer close, chart toggles) are operable via keyboard (`Tab`, `Enter`, `Space`, `Escape`).
- **AC-022:** Campaign Detail Drawer uses `role="dialog"`, `aria-modal="true"`, closes on `Escape`, and has a clearly labeled close button.
- **AC-023:** Sortable table headers expose `aria-sort` state, and icon-only buttons include descriptive `aria-label` attributes.
- **AC-024:** Text and UI status badges meet WCAG 2.1 AA contrast ratios (`>= 4.5:1` for normal text).

## 7. Error and Empty States
- **AC-025:** When search or status filters match zero campaigns, the table renders a clear empty state with a functional "Reset filters" button.
- **AC-026:** Application includes a React Error Boundary fallback UI and clean loading skeleton state for resilient rendering.

## 8. Testing
- **AC-027:** Vitest unit test suite verifies all analytics calculations (weighted rates, zero-baseline deltas, UTC date-window boundaries, missing activity/snapshot days, funnel invariants), insight sample-size/threshold rules, and CSV escaping with 100% pass rate.
- **AC-028:** `npm run lint` and `npm run build` (`tsc -b && vite build`) exit with code `0` and zero warnings/errors.

## 9. Documentation
- **AC-029:** `README.md` documents the unofficial concept disclaimer, features, simplified analytics methodology, tech stack, local setup commands, and project structure.

## 10. Deployment
- **AC-030:** Application builds cleanly and deploys to a public Vercel URL with zero console errors on initial load.

## 11. Explainable Insights & Sample-Size Guards
- **AC-031:** Insight engine enforces minimum sample-size guards (`>= 50` invitations sent for campaign-level rate comparisons/rankings, `>= 15` accepted for post-acceptance reply evaluation, `>= 10` replied for meeting conversion evaluation) and emits an `INSUFFICIENT_DATA` insight when below threshold.
- **AC-032:** Declining-performance insights trigger only when both comparison periods meet minimum sample size (`>= 50` invites) and the rate drops by `>= 3.0 pp`.
- **AC-033:** All insight thresholds are defined as configurable constants in `src/lib/analytics/insights.ts`, labeled as demonstration heuristics (not industry benchmarks), and phrased without causal claims.
