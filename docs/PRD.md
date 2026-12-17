# Product Requirements Document (PRD): Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Version:** 1.0 (Layer 1 Blueprint)  
**Date:** December 17, 2026

---

## 1. Product Overview

**Ampliflow – Actionable Analytics Dashboard** is an independent, unofficial frontend product improvement concept built for the Frontend Vibe Coding Internship application at Ampliflow. It reimagines how LinkedIn outreach operators (founders, sales reps, recruiters, and agencies) move from observing raw outreach metrics to diagnosing funnel bottlenecks and taking immediate, high-leverage next actions.

All data in this application is **100% deterministic, locally simulated demo data** representing 6+ realistic LinkedIn outreach campaigns over 180 days. The interface is explicitly labeled as an unofficial concept with no backend, no authentication, and no live LinkedIn or external AI API integration.

---

## 2. Problem Statement and Hypothesis

### Working Design Hypothesis
> **Hypothesis:** Campaign analytics become significantly more valuable when users can move quickly from observing performance metrics to identifying bottlenecks, prioritizing attention, and selecting relevant next actions.

*Important Framing:* This is a **design hypothesis** motivating an independent frontend concept, not a verified deficiency in Ampliflow's production product.

### User Problems
- **Metric-to-Action Gap:** Operators can see counts (invites sent, accepted, replied) and rates, but must manually cross-reference tables and date windows to figure out *which* campaign is dragging down results and *why*.
- **Alert Fatigue / Scattered Triage:** Unread replies, high pending invitation backlogs, and sudden acceptance drops require immediate attention, yet often sit buried inside individual campaign views.
- **Snapshot vs. Trend Confusion:** Mixing cumulative period metrics (invites sent over 30 days) with point-in-time operational backlogs (current pending invitations or unread replies) can mislead users if not clearly separated.

### Expected Product Value
- Reduces time-to-diagnosis by surfacing explainable, rule-based bottleneck insights alongside every KPI and campaign row.
- Surfaces a prioritized **Needs Attention** queue so users can triage operational risks before they hurt LinkedIn account health or lose warm leads.

---

## 3. Goals

1. **Answer Three Core Questions Above/Near the Fold:** *What is working?* *What requires attention?* *What should I do next?*
2. **Mathematical Consistency:** Power every KPI card, chart, funnel, table, drawer, and insight from a single typed, unit-tested analytics engine.
3. **Explainable Intelligence:** Provide deterministic, rule-based insights and recommendations with transparent thresholds—never opaque or fabricated "AI" claims.
4. **Production-Grade Frontend Craft:** Deliver a responsive, accessible, keyboard-navigable, cleanly architected React + TypeScript + Tailwind CSS application.

---

## 4. Non-Goals

- Reproducing Ampliflow's proprietary production UI, branding assets, or authenticated app.
- Implementing a backend, database, authentication, or user accounts.
- Integrating with LinkedIn APIs, live outreach automation, or external LLM/AI APIs.
- Building a sequence builder, unified inbox message composer, or billing/settings system.
- Adding P2 enhancements before all P0 and P1 requirements pass acceptance criteria.

---

## 5. Target Personas

1. **Priya — B2B SaaS Founder (Founder-Led Sales):** Checks outreach 2–3 times a week for 10 minutes; needs instant clarity on which ICP campaign is booking calls and whether unread replies are piling up.
2. **Rohan — Account Executive / SDR:** Runs 4–6 concurrent outbound campaigns; needs to compare acceptance vs. post-acceptance reply rates to decide whether to tweak targeting or follow-up copy.
3. **Ananya — Technical Recruiter:** Sources senior engineers; closely watches pending invitations (account safety) and reply conversion.
4. **Vikram — Outbound Agency Lead:** Reviews multi-campaign performance weekly and exports CSV summaries for client check-ins.

---

## 6. Jobs to be Done (JTBD)

- **When** I open my outreach analytics on Monday morning, **I want to** see how the last 7/30/90 days compare to the previous period, **so I can** immediately tell if pipeline momentum is improving or decaying.
- **When** a campaign's conversion drops, **I want to** know which funnel stage is the bottleneck (Invite → Accept vs. Accept → Reply vs. Reply → Meeting), **so I can** fix the right problem instead of rewriting the wrong step.
- **When** operational backlogs build up (unread replies, pending invites), **I want** a prioritized attention list with clear next actions, **so I can** protect account health and respond to warm leads fast.

---

## 7. User Stories

- **US-01:** As a founder, I can switch the date range (7d, 30d, 90d) and see all KPIs, period deltas, charts, funnels, and campaign rows update consistently.
- **US-02:** As a sales rep, I can inspect a 4-stage conversion funnel (Invitations Sent → Accepted → Replied → Meetings Booked) with stage-to-stage conversion rates.
- **US-03:** As a recruiter, I can view a Needs Attention panel highlighting campaigns with unread replies, high pending invite ratios, or declining acceptance rates, and mark alerts as reviewed.
- **US-04:** As an agency lead, I can search, filter by status, and sort the campaign comparison table (scoped locally to the table), then click any campaign to open a detail drawer respecting the global date range.
- **US-05:** As an agency lead, I can export the currently filtered campaign summary table (under the active global date range) to CSV for offline reporting.

---

## 8. Prioritized Feature Requirements

### P0 — Core MVP
1. **Responsive Application Shell:** Clean sidebar/top-bar navigation, "Unofficial Concept • Demo Data" badge, clear header with date-range selector.
2. **Campaign Overview & KPI Cards:** 6 core KPIs (Invitations Sent, Accepted Invitations, Acceptance Rate, Overall Reply Rate, Meetings Booked, plus Snapshot Operational Health: Unread Replies / Pending Invites) with previous-period delta badges.
3. **Date-Range Selection & Previous-Period Comparison:** Presets for `7d`, `30d`, `90d` comparing Current Period vs. Equivalent Previous Period.
4. **Outreach Performance Chart:** Time-series Recharts visualization of daily Invitations Sent, Accepted, Replied, and Meetings Booked over the selected range.
5. **Conversion Funnel:** 4-stage funnel (`Sent → Accepted → Replied → Meetings Booked`) with counts and conversion percentages.
6. **Campaign Comparison Table:** Searchable, status-filterable, sortable table of all campaigns with key counts, rates, and health indicator.
7. **Campaign Detail Drawer:** Slide-over drawer showing selected campaign's KPIs, period deltas, mini funnel, daily trend, and specific rule-based recommendations.
8. **Explainable, Rule-Based Insights:** Deterministic insight cards explaining *why* a metric or campaign is flagged and *what* to do next.
9. **Needs Attention Panel:** Prioritized list of actionable alerts derived from current snapshot and period performance.
10. **Accessible & Functional Controls:** Full keyboard navigation, ARIA labels, focus management in drawers, and zero dead/stub controls.

### P1 — Product Refinement
1. **CSV Export:** Download filtered campaign comparison metrics as a properly escaped `.csv` file.
2. **Interactive Chart Legends & Tooltips:** Toggleable series in the performance chart with formatted custom tooltips.
3. **Meaningful Empty States:** Helpful reset-filters CTA when search/filter yields 0 campaigns.
4. **Loading & Error States:** Simulated skeleton/loading transition or error boundary fallback for resilience.
5. **Mobile Navigation:** Responsive drawer/sheet navigation on viewports `< 768px`.
6. **Reviewed-Alert State:** Users can mark Needs Attention items as "Reviewed" (and unmark/reset) in local state.
7. **Consistent Reusable UI Components:** Standardized Card, Badge, Button, Table, Drawer, and EmptyState primitives.

### P2 — Optional Enhancements (Deferred Until P0 & P1 Complete)
1. Side-by-side multi-campaign comparison chart.
2. Optional light/dark theme toggle.
3. Day-of-week / pacing distribution mini-chart.

### Scope Realism Assessment
The P0 + P1 scope is **realistic and well-calibrated** for a focused frontend internship submission using React, TypeScript, Tailwind CSS, Recharts, and Vitest. Low-value distractions (multi-page routing, mock auth flows, fake AI chatboxes) are intentionally excluded so 100% of effort goes into analytics accuracy, visual polish, and actionable UX.

---

## 9. Dashboard Information Architecture

### Desktop (`>= 1280px`)
- **Left Sidebar (`240px`):** Brand/Concept mark, primary nav (`Overview`, `Campaigns` scroll/focus, `Methodology` info modal/drawer), Demo Data indicator.
- **Top Header:** Page title, Date-Range Selector (`Last 7 days`, `Last 30 days`, `Last 90 days`), Export CSV button, Reset Filters/Alerts control.
- **Above the Fold:**
  1. **KPI Summary Strip** (Period totals & rates with previous-period deltas + Snapshot alert counters).
  2. **2-Column Core Workspace (`8/4` split):**
     - Left: **Outreach Performance Time-Series Chart** + **4-Stage Conversion Funnel**.
     - Right: **Needs Attention Panel** (prioritized alerts with "Mark reviewed" & "Inspect campaign") + **Explainable Insights**.
- **Below the Fold:**
  3. **Campaign Comparison Table** (Search, Status Filter, Sortable Columns, Health Badge, Row click → **Campaign Detail Drawer**).

### Tablet (`768px – 1279px`)
- Collapsible sidebar or compact top nav; KPI strip wraps cleanly to 2×3 or 3×2 grid; Needs Attention stacks below Chart + Funnel; Table scrolls horizontally if needed with sticky campaign name column.

### Mobile (`< 768px`)
- Hamburger mobile nav drawer; single-column KPI cards (2-up compact grid for counts); stacked Chart, Funnel, Needs Attention, and Campaign cards/table; full-width Campaign Detail Drawer.

### Filter & State Scope Rules (Locked)
To prevent user confusion between workspace-wide analytics and table-local exploration:
- **Global Date Range (`7d | 30d | 90d`):** Affects **all** analytics sections (KPI strip, outreach performance chart, conversion funnel, campaign comparison table, campaign detail drawer, Needs Attention alerts, explainable insights, and CSV export).
- **Campaign Search:** Affects the **campaign comparison table only**.
- **Campaign Status Filter (`All | Active | Paused | Completed`):** Affects the **campaign comparison table only**.
- **Table Sorting:** Affects **campaign table row ordering only** (and the row order of exported CSV).
- **Campaign Detail Drawer:** Always respects the active **global date range** (and does not get hidden by table-local search/status filters once opened).
- **CSV Export:** Exports the **currently filtered and sorted campaign table dataset** for the active **global date range**.
- **Insight & Alert Actions:** Clicking an insight or alert action opens the relevant **Campaign Detail Drawer** or applies the applicable **filtered table view**.
- **Reviewed Alert State:** Marking an alert as reviewed affects **local demo state only**. Alerts use **stable, period-specific identifiers** (`${ruleId}:${campaignId}:${dateRange}`), meaning reviewed state is scoped per date range (switching `30d` → `90d` evaluates `90d` alerts independently; switching back preserves `30d` reviewed state), with a manual "Reset reviewed" action.

---

## 10. User Journeys

1. **Weekly Health Check (What is working?):** User lands on Overview → defaults to `Last 30 days` → scans KPI deltas (e.g., Acceptance Rate `34.2% (+2.1 pp)`) → checks Performance Chart for steady daily pacing.
2. **Triage & Bottleneck Diagnosis (What requires attention?):** User spots 2 high-priority items in *Needs Attention* (e.g., *"Enterprise CTOs: 14 unread replies"* and *"Recruiting – Staff Eng: Acceptance dropped -8.4 pp"*).
3. **Action Selection (What should I do next?):** User clicks *"Recruiting – Staff Eng"* → Campaign Detail Drawer opens → sees Bottleneck Insight (*"Acceptance rate 19.1% vs. 34% benchmark; reply rate post-accept is strong at 42%"*) → sees concrete recommendation (*"Refine audience filters and test a shorter connection note rather than changing follow-up messages"*).

---

## 11. Analytics Methodology

> **Disclaimer:** This is a **simplified simulated analytics model** created for demonstration purposes. It assumes **same-period attribution** and does not represent actual LinkedIn event timing, production cohort analytics, or how Ampliflow calculates metrics in production.

### Typed Mock Data Model
- **Campaigns:** Minimum **6 campaigns** covering diverse personas and current statuses (`active`, `paused`, `completed`), each with `id`, `name`, `targetPersona`, `status`, `dailyCap`, and `dailyRecords`.
- **Campaign Status Semantics:** `status` represents **current demo metadata** for the campaign (unless historical status transitions are separately modeled in data).
- **Historical Horizon:** **180 consecutive UTC calendar days** of deterministic daily records per campaign (seeded pseudo-random generator, zero `Math.random()` at render time), enabling both a **90-day current range** and an **equivalent 90-day previous range** (`180 = 90 + 90`).
- **Daily Activity Record Fields:**
  - `date` (`YYYY-MM-DD`, UTC calendar day)
  - `invitationsSent` (period flow)
  - `acceptedInvitations` (period flow)
  - `repliedProspects` (unique replied prospects, period flow)
  - `meetingsBooked` (period flow)
  - `pendingInvitationsSnapshot` (point-in-time queue count at end of day)
  - `unreadRepliesSnapshot` (point-in-time inbox backlog at end of day)

### Funnel Invariant
For every daily record and every aggregated period, the simplified same-period funnel strictly maintains:
$$\text{Meetings Booked} \le \text{Replied Prospects} \le \text{Accepted Invitations} \le \text{Invitations Sent}$$
Funnel stages are aggregated consistently from this same simplified simulated population.

### Metric Definitions, Weighted Aggregation & Period Comparisons
All workspace/portfolio rates are **weighted aggregate rates** computed from **aggregate numerators and denominators** ($\frac{\sum \text{numerator}}{\sum \text{denominator}}$), **never** by unweighted averaging of individual campaign rates.

| Metric | Formula | Type | Comparison Delta |
| :--- | :--- | :--- | :--- |
| **Invitations Sent** | $\sum \text{invitationsSent}$ | Period Total | Percentage change: $\frac{\text{Curr} - \text{Prev}}{\text{Prev}} \times 100$ |
| **Accepted Invitations** | $\sum \text{acceptedInvitations}$ | Period Total | Percentage change |
| **Replied Prospects** | $\sum \text{repliedProspects}$ | Period Total | Percentage change |
| **Meetings Booked** | $\sum \text{meetingsBooked}$ | Period Total | Percentage change |
| **Acceptance Rate** | $\frac{\sum \text{Accepted}}{\sum \text{Invitations Sent}} \times 100$ | Weighted Rate (%) | Percentage-point (`pp`) change: $\text{Curr\%} - \text{Prev\%}$ |
| **Overall Reply Rate** | $\frac{\sum \text{Replied}}{\sum \text{Invitations Sent}} \times 100$ | Weighted Rate (%) | Percentage-point (`pp`) change (`pp`) |
| **Post-Acceptance Reply Rate** | $\frac{\sum \text{Replied}}{\sum \text{Accepted}} \times 100$ | Weighted Rate (%) | Percentage-point (`pp`) change (`pp`) |
| **Meeting Conversion Rate** | $\frac{\sum \text{Meetings Booked}}{\sum \text{Replied}} \times 100$ | Weighted Rate (%) | Percentage-point (`pp`) change (`pp`) |
| **Pending Invitations** | Latest available `pendingInvitationsSnapshot` at or before period end | **Point-in-Time Snapshot** | Absolute diff vs. previous period's end snapshot (**NEVER summed across days**) |
| **Unread Replies** | Latest available `unreadRepliesSnapshot` at or before period end | **Point-in-Time Snapshot** | Absolute diff vs. previous period's end snapshot (**NEVER summed across days**) |

### Date-Range Boundaries & Edge-Case Rules
1. **Fixed Reference Date & UTC Boundaries:** Anchored to a fixed reference date $D_{\text{max}}$ matching the **latest date in the deterministic dataset**, using **inclusive UTC calendar-day boundaries** (`00:00:00Z` to `23:59:59Z` equivalent by `YYYY-MM-DD` string/UTC day).
2. **Non-Overlapping Equivalent Periods:** For range $N \in \{7, 30, 90\}$:
   - Current period: $[D_{\text{max}} - (N - 1), \; D_{\text{max}}]$ ($N$ inclusive UTC days)
   - Previous period: $[D_{\text{max}} - (2N - 1), \; D_{\text{max}} - N]$ ($N$ inclusive UTC days, zero overlap)
3. **Missing Activity Days:** Missing dates within a period are treated as `0` for flow metrics (`invitationsSent`, `acceptedInvitations`, `repliedProspects`, `meetingsBooked`) so time-series charts remain continuous.
4. **Missing Snapshot Dates:** Snapshot metrics (`Pending Invitations`, `Unread Replies`) use the **latest available observation at or before the period end date** (`<= endDate`). If no observation exists on or before `endDate`, the snapshot is marked **Unavailable** (`null` → `"—"`).
5. **Zero-Denominator Rates:** When a rate's denominator is `0`, the rate returns `null` and is displayed as **Unavailable** (`"—"`), **never** misleadingly labeled as `0.0%`.
6. **Zero-Baseline Count Comparisons:**
   - If `prev === 0` and `curr > 0`: delta is labeled **`New`** (or **`No baseline`**), never `Infinity%`.
   - If `prev === 0` and `curr === 0`: delta is labeled **`No activity`**.
7. **Rate Delta (`pp`) Availability:** Percentage-point (`pp`) change is calculated **only when both current and previous rates are defined** (`!== null`). If either rate is unavailable, the `pp` delta is displayed as **Unavailable** (`"—"`).
8. **Single Source of Truth:** All KPI cards, charts, funnels, tables, drawers, insights, Needs Attention alerts, and CSV exports consume outputs from `src/lib/analytics/` pure functions.

### Explainable, Rule-Based Insight & Alert Specifications
> **Demonstration Heuristics Disclaimer:** All thresholds below are **configurable analytics constants** in `src/lib/analytics/insights.ts` and are explicitly labeled as **demonstration heuristics**, not industry benchmarks. Insights describe observed patterns and **do not claim causal relationships** from descriptive analytics.

#### Minimum Sample-Size Guards
- **Campaign-level rate comparisons / rankings:** Minimum `50` invitations sent (`MIN_INVITES_FOR_RATE = 50`) in the active period (and in both periods for period-over-period rate comparisons).
- **Post-acceptance reply rate evaluation:** Minimum `15` accepted invitations (`MIN_ACCEPTED_FOR_REPLY_RATE = 15`).
- **Meeting conversion evaluation:** Minimum `10` unique replied prospects (`MIN_REPLIED_FOR_MEETING_RATE = 10`).

#### Deterministic Insight Rules
| Rule ID | Condition (Demo Heuristics) | Output & Supporting Evidence | Recommended User Action |
| :--- | :--- | :--- | :--- |
| **`STRONGEST_CAMPAIGN`** | Among campaigns with `invitationsSent >= 50`, highest composite score (weighted Meeting Conversion, Post-Accept Reply Rate, Acceptance Rate) AND Meeting/Reply rate above portfolio weighted average. | Names campaign + exact rates & sample size (e.g., *"38.2% acceptance, 24.5% reply rate across 210 invites"*). | Open Campaign Detail Drawer to inspect top-performing messaging & audience segment for reuse. |
| **`DECLINING_PERFORMANCE`** | Both current & previous periods have `>= 50` invites sent, AND Acceptance Rate or Overall Reply Rate dropped by **`>= 3.0 pp`** (`<= -3.0 pp`). | Names campaign + exact `pp` drop across both periods (e.g., *"Acceptance dropped -4.8 pp (34.1% → 29.3%)"*). | Open Campaign Detail Drawer to review recent audience/copy changes and pause or adjust targeting. |
| **`CONVERSION_BOTTLENECK`** | Campaign meets sample size (`>= 50` invites) and shows a clear stage drop-off: either Acceptance Rate `< 25%` (invite stage) OR Post-Accept Reply Rate `< 18%` (messaging stage) OR Meeting Conversion `< 15%` (closing stage). | Identifies specific bottleneck stage + observed rate vs. demo threshold/portfolio average. | Open Campaign Detail Drawer; focus optimization on the flagged stage rather than unrelated steps. |
| **`HEALTHY_ACCEPT_LOW_REPLY`** | `invitationsSent >= 50`, `acceptedInvitations >= 15`, Acceptance Rate `>= 30%` (or `>=` portfolio avg), AND Post-Acceptance Reply Rate `< 18%` (or `>= 5 pp` below portfolio avg). | Highlights divergence: prospects accept the invite but rarely reply to follow-ups, with exact rates. | Review post-acceptance follow-up sequence timing, value proposition, and CTA friction. |
| **`UNREAD_REPLIES_REVIEW`** | `unreadRepliesSnapshot >= 5` on a campaign (or `paused` campaign with `unreadRepliesSnapshot > 0`). | Reports exact point-in-time unread reply count and campaign status. | Open Campaign Detail Drawer / triage warm replies promptly before leads go cold. |
| **`INSUFFICIENT_DATA`** | Campaign has `< 50` invitations sent in the active period (or `< 15` accepted / `< 10` replied for downstream stage rules). | Explicitly states *"Insufficient sample size for reliable rate comparison"* with current count (`n / 50`). | Allow more outreach volume to accumulate before drawing performance conclusions. |

#### Needs Attention Alert Triggers (Local Demo State)
1. **Unread Replies Backlog:** `unreadRepliesSnapshot >= 5` (High) or `paused` with `unreadRepliesSnapshot > 0` (High).
2. **Pending Invitations Saturation:** `pendingInvitationsSnapshot >= 150` (Medium/High — account safety hygiene).
3. **Rate Decline Alert:** `>= 3.0 pp` drop in Acceptance Rate or Overall Reply Rate with `>= 50` invites in both periods (Medium).

---

## 12. UX and Accessibility Requirements

- **WCAG 2.1 AA Contrast:** All body text, KPI numbers, and status badges meet $\ge 4.5:1$ contrast (large text $\ge 3:1$).
- **Keyboard Navigation:** All buttons, date-range tabs, table sort headers, row triggers, and drawer close buttons are reachable via `Tab`/`Enter`/`Space`/`Escape`.
- **Semantic Landmarks & ARIA:** Proper `<header>`, `<nav>`, `<main>`, `aria-label` on icon-only controls, `aria-sort` on sortable table headers, and `role="dialog"` / `aria-modal="true"` on the Campaign Detail Drawer.
- **Tabular Numerals:** All KPIs and table metrics use `tabular-nums` for clean vertical alignment.

---

## 13. Proposed Success Metrics

> **Note:** These are **proposed evaluation metrics** for the concept design, not actual measured outcomes from production users.

- **Time-to-First-Insight (Proposed):** User can identify the top-performing campaign and top bottleneck campaign within 15 seconds of landing.
- **Triage Completion (Proposed):** 100% of simulated Needs Attention alerts link directly to the relevant Campaign Detail Drawer and support reviewed-state tracking.
- **Calculation Integrity (Verifiable):** 100% of analytics unit tests pass with zero `NaN`/`Infinity` leaks and exact period-over-period parity across all components.

---

## 14. Constraints

- Frontend-only (React + TypeScript + Vite).
- No backend, database, authentication, LinkedIn API, or external AI API.
- Deterministic, explainable insights only.
- Clearly labeled as an **Unofficial Concept** with **Demo Data**.

---

## 15. Risks, Assumptions and Trade-offs

- **Risk:** Vite 8 + React 19 + TypeScript 6.0 are very recent releases; some UI/chart libraries (e.g., Recharts or shadcn/ui primitives) may have peer-dependency warnings. *Mitigation:* Verify compatibility during Layer 2 dependency installation and use clean React wrappers if needed.
- **Trade-off:** Using local deterministic TypeScript data instead of a mock REST server keeps the app fast, offline-capable, and easy to deploy on Vercel, at the cost of not demonstrating async network fetching (mitigated by clean loading/error boundary states).

---

## 16. Definition of Done

The project is complete when:
1. All P0 and P1 acceptance criteria in `docs/ACCEPTANCE_CRITERIA.md` pass verification.
2. `npm run lint`, `npm run build`, and `vitest` unit tests pass with zero errors.
3. The app is deployed to Vercel, documented in `README.md`, and demonstrated via PR and Loom walkthrough.

