# Analytics Methodology: Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 17, 2026  
**Layer:** Layer 3 — Deterministic Mock Data & Analytics Calculation Engine

---

## 1. Overview
This document specifies the **simplified simulated analytics engine** implemented in `src/lib/analytics/` and `src/data/mockCampaigns.ts`. All metrics are computed from deterministic simulated data using pure TypeScript functions with zero dependencies on React, Recharts, Tailwind, or browser APIs.

---

## 2. Domain Model
Defined in `src/lib/analytics/types.ts`:
- **`Campaign`:** `id`, `name`, `targetPersona`, `status` (`'active' | 'paused' | 'completed'` — current demo metadata, not reconstructed historical status), `startDate` (`YYYY-MM-DD`), `dailyCap`, and `dailyRecords`.
- **`DailyCampaignActivity`:** Separates **flow metrics** (`invitationsSent`, `acceptedInvitations`, `repliedProspects`, `meetingsBooked`) from **point-in-time snapshots** (`pendingInvitations: number | null`, `unreadReplies: number | null`) per UTC calendar date.
- **`DashboardAnalytics`:** Unified view model containing `windows`, `portfolio`, `funnel`, `timeSeries`, and `campaigns`.

---

## 3. Dataset Generation Strategy and Seed
- Implemented in `src/data/mockCampaigns.ts` using a deterministic **Mulberry32** seeded PRNG (`MOCK_DATA_SEED = 20261217`).
- Generated once at module load (`MOCK_CAMPAIGNS`), never during React rendering, and never using `Math.random()` or `Date.now()`.

---

## 4. Fixed Reference Date
- **`DATASET_REFERENCE_DATE` (`D_max`):** `'2026-12-17'` (UTC).
- **`DATASET_HISTORY_DAYS`:** `180` consecutive UTC calendar days (`2026-06-21` through `2026-12-17`), supporting both a `90d` current window and a `90d` previous window.

---

## 5. Simulated Campaign Scenarios
1. **SaaS Founders Outreach** (`active`): Strong acceptance & post-acceptance reply/meeting conversion.
2. **B2B Sales Leaders** (`active`): Improving acceptance & reply rates in recent 30 days vs. previous 30 days.
3. **Recruiter Outreach** (`active`): Declining reply rate (`-4.2 pp` overall reply rate in 30d vs. previous 30d).
4. **Agency Partnerships** (`active`): Healthy acceptance (`36.7%`) paired with low post-acceptance reply rate (`9.0%`).
5. **Enterprise Decision Makers** (`completed`): Lower-volume campaign (`startDate` 110 days prior to `D_max`, paused final 18 days).
6. **Startup Networking** (`paused`): Paused for the final 22 days with omitted observation days (`omitDaysModulo: 19`) and `5` unread replies.

---

## 6. Date-Period Calculations
Implemented in `src/lib/analytics/dateRange.ts` using strict `YYYY-MM-DD` validation and `Date.UTC`:
- **Current Period:** `[D_max - (N - 1), D_max]` ($N \in \{7, 30, 90\}$ inclusive UTC days).
- **Previous Period:** `[D_max - (2N - 1), D_max - N]` ($N$ inclusive UTC days, zero overlap).
- **Boundary Safety:** Handles month-end, year-end, and leap-year transitions (verified with `2024-02-29` fixture) without DST or local-timezone drift.

---

## 7. Flow Metric Definitions
Implemented in `src/lib/analytics/aggregation.ts`:
- `invitationsSent`, `acceptedInvitations`, `repliedProspects`, `meetingsBooked` summed over records within the inclusive interval.
- Missing activity days are normalized to `0` for flow metrics.
- Portfolio totals equal the exact sum of campaign totals. Input arrays are never mutated.

---

## 8. Weighted Rate Definitions
Implemented in `src/lib/analytics/rates.ts`:
- Stored internally as **unrounded normalized fractions in `[0, 1]`**, or `null` when denominator `<= 0` (never `NaN`, `Infinity`, or misleading `0`).
- **Weighted Portfolio Rates:** Computed as $\frac{\sum \text{numerator}}{\sum \text{denominator}}$, never by averaging campaign rates:
  - `acceptanceRate` = `acceptedInvitations / invitationsSent`
  - `overallReplyRate` = `repliedProspects / invitationsSent`
  - `postAcceptanceReplyRate` = `repliedProspects / acceptedInvitations`
  - `meetingConversionRate` = `meetingsBooked / repliedProspects`

---

## 9. Previous-Period Comparison Methodology
Implemented in `src/lib/analytics/comparisons.ts` using discriminated unions:
- **Count Comparison (`CountComparison`):**
  - `prev > 0`: `status: 'calculable'`, `percentageChange = ((curr - prev) / prev) * 100`.
  - `prev === 0 && curr > 0`: `status: 'new_activity'`, `percentageChange: null`.
  - `prev === 0 && curr === 0`: `status: 'no_activity'`, `percentageChange: null`.
- **Rate Comparison (`RateComparison`):**
  - Both rates non-null: `status: 'calculable'`, `percentagePointChange = (curr - prev) * 100`.
  - Either rate `null`: `status: 'unavailable'`, `percentagePointChange: null`.

---

## 10. Snapshot Observation and Coverage Semantics
Implemented in `src/lib/analytics/snapshots.ts`:
- `Pending Invitations` and `Unread Replies` are **point-in-time snapshots**, never summed across historical days.
- For each campaign, selects the **latest eligible non-null observation on or before `periodEndDate`** (`<= periodEndDate`), excluding future dates and returning `{ value: null, observationDate: null, isAvailable: false }` if none exists.
- Portfolio snapshots expose `{ total, availableCampaigns, totalCampaigns, isComplete }` so partial coverage is never silently presented as complete.

---

## 11. Conversion Funnel Methodology
Implemented in `src/lib/analytics/funnel.ts`:
- Ordered 4 stages: `Invitations Sent` → `Accepted Invitations` → `Replied Prospects` → `Meetings Booked`.
- Computes `count`, `conversionFromPrevious`, `dropOffCount`, `dropOffRate`, and `overallConversion` using the exact same `FlowTotals` as KPI cards.
- Smart Insight thresholds and campaign ranking/scoring policies are deferred to **Layer 5**.

---

## 12. Time-Series Methodology
Implemented in `src/lib/analytics/timeSeries.ts`:
- Produces chronological daily `TimeSeriesPoint[]` with exactly `N` points (`7`, `30`, or `90`) for the current interval.
- Missing daily flow records are zero-filled so series sums reconcile exactly with `FlowTotals`.

---

## 13. Public Analytics Interface and Example Usage
Single public entry point: `getDashboardAnalytics(campaigns, dateRange, referenceDate?)` exported from `src/lib/analytics/index.ts`.
```ts
import { MOCK_CAMPAIGNS } from '@/data/mockCampaigns'
import { getDashboardAnalytics } from '@/lib/analytics'

const dashboard = getDashboardAnalytics(MOCK_CAMPAIGNS, 30)
// dashboard.portfolio.currentRates.acceptanceRate -> 0.381...
// dashboard.funnel[0].count === dashboard.portfolio.currentTotals.invitationsSent
```

---

## 14. Edge-Case Handling
- Zero denominators → `null` (unavailable), distinct from genuine `0` numerator with positive denominator.
- Malformed or non-existent UTC dates (e.g., `2026-02-30`) → explicit `Error` thrown by `parseUtcDate`.
- Empty campaign arrays → `EMPTY_FLOW_TOTALS`, `null` rates, `isComplete: false` snapshots.

---

## 15. Actual Computed Example Outputs (30-Day Window: `2026-11-18` to `2026-12-17`)

| Campaign | Status | Sent | Accepted | Overall Reply | Post-Accept Reply | Meetings | Pending | Unread | Reply Delta (`pp`) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SaaS Founders Outreach | active | 713 | 308 | 10.9% | 25.3% | 22 | 103 | 12 | +0.7 pp |
| B2B Sales Leaders | active | 622 | 238 | 8.8% | 23.1% | 14 | 127 | 9 | +2.0 pp |
| Recruiter Outreach | active | 648 | 229 | 5.7% | 16.2% | 7 | 199 | 10 | -4.2 pp |
| Agency Partnerships | active | 603 | 221 | 3.3% | 9.0% | 2 | 213 | 8 | -0.5 pp |
| Enterprise Decision Makers | completed | 64 | 21 | 10.9% | 33.3% | 1 | 34 | 2 | +4.1 pp |
| Startup Networking | paused | 100 | 31 | 6.0% | 19.4% | 2 | 61 | 5 | -1.9 pp |
| **Portfolio Total (Weighted)** | — | **2,750** | **1,048** | **7.4%** | **19.4%** | **48** | **737 (6/6)** | **46 (6/6)** | **-0.5 pp** |

---

## 16. Testing Strategy
- 6 colocated Vitest test files (`src/lib/analytics/*.test.ts`) verifying date boundaries, leap-year arithmetic, weighted `32%` acceptance fixture, zero-denominator/zero-baseline states, `+4 pp` comparison, snapshot fallback/future exclusion/partial coverage, funnel/time-series reconciliation, and 180-day mock data invariants.

---

## 17. Differences from Real-World Production Analytics
- Assumes **same-period attribution** (`meetingsBooked <= repliedProspects <= acceptedInvitations <= invitationsSent` on the same UTC day), whereas real LinkedIn acceptances and replies occur with multi-day lag across cohorts.
- Meeting bookings are a simulated concept extension.
- Campaign `status` is current demo metadata rather than historical status event logs.

---

## 18. Known Limitations
- Simulated demo dataset only; not connected to live LinkedIn or Ampliflow production telemetry.
- Visual formatting (`%`, `pp`, `Unavailable` labels) and UI rendering are deferred to Layer 4+.

