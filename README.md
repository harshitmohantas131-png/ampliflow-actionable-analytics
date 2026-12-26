# Ampliflow — Actionable Analytics Dashboard

> An independent, unofficial frontend concept that transforms simulated LinkedIn outreach analytics into explainable insights and actionable campaign workflows.

**Disclaimer:** This repository is an unofficial product improvement concept built for the **Frontend Vibe Code Internship** application at Ampliflow. It uses 100% deterministic simulated data, has no backend or authentication, and is not affiliated with, endorsed by, or connected to Ampliflow's production systems or LinkedIn.

---

## A. Project Overview

Campaign analytics dashboards show what happened, but busy founders, sales reps, recruiters, and agencies often still have to synthesize multiple tables and rates to decide what requires attention right now and what to do next.

This concept organizes outreach analytics into a centralized **decision-support workflow** built around three questions:

1. **What is working?** — Weighted portfolio KPIs, outreach trends, conversion funnel, and strongest-campaign benchmarks.
2. **What requires attention?** — Prioritized, compact **Needs Attention** triage queue for rate declines, unread reply backlogs, and conversion bottlenecks.
3. **What should I do next?** — Strategic, deterministic **Smart Insights** with supporting evidence and non-causal next-step guidance.

*(Note: Proposed enhancements are design hypotheses for an independent concept, not claims that Ampliflow's production product lacks these capabilities.)*

---

## B. Live Demo & Walkthrough

- **Live Demo (Vercel):** *Pending deployment (Layer 10)*
- **Loom Walkthrough:** *Pending recording (Layer 10)*

---

## C. Screenshots

*Real-browser viewport screenshots are pending manual Chrome QA (`docs/MANUAL_BROWSER_QA.md`). Planned captures:*

- Desktop analytics overview (`1440 × 900`) — *Pending*
- Needs Attention & Smart Insights — *Pending*
- Campaign comparison table — *Pending*
- Campaign detail drawer (standard viewport capture) — *Pending*
- Mobile dashboard (`390 × 844`) — *Pending*

---

## D. Core Product Features

- **Global Date-Range Filtering:** Switch between `Last 7 days`, `Last 30 days` (default), and `Last 90 days` with non-overlapping UTC previous-period comparisons (`%` for counts, `pp` for rates).
- **Primary KPI Strip:** `Invitations Sent` (neutral volume delta), `Acceptance Rate`, `Overall Reply Rate`, and `Meetings Booked` with tooltip definitions and tabular numerals.
- **Interactive Outreach Performance Chart:** Recharts linear line chart with interactive series toggles, UTC tooltip, and an expandable accessible daily data table.
- **4-Stage Conversion Funnel:** Strictly proportional bars (`Invitations Sent → Accepted → Replied → Meetings Booked`) with step conversion and drop-off counts.
- **Point-in-Time Operational Snapshots:** `Pending Invitations` and `Unread Replies` anchored to the latest eligible observation date (never summed across days), with partial-coverage indicators.
- **Compact Needs Attention Queue:** Prioritized alerts (severity-first) displaying top **3** unreviewed items by default, with `Show all` expansion, `Mark reviewed`, `Undo`, `Show reviewed`, `Reset`, and period-isolated session state.
- **Strategic Smart Insights:** Rule-based findings (`positive_performance`, `conversion_opportunity`, `insufficient_data` by default) with `Include alerts` toggle, expandable evidence, and non-causal recommendations.
- **Campaign Comparison Table:** Case-insensitive search (name & persona), status filters (`All`, `Active`, `Paused`, `Completed`), full-precision sorting (nulls always last), and table-local scoping that preserves global KPIs.
- **Lazy-Loaded Campaign Detail Drawer:** Slide-over modal drawer (`React.lazy` + `<Suspense>` + dedicated `ErrorBoundary`) with campaign-scoped KPIs, chart, funnel, snapshots, and intelligence findings.
- **Client-Side CSV Export:** RFC-4180 escaped, formula-injection-protected export of the filtered and sorted campaign rows for the active global date range (18 unit-bearing columns).

---

## E. Product Design Decisions

- **Needs Attention vs. Smart Insights:** Separating operational triage (declines & unread backlogs) from strategic performance insights eliminates prominent card repetition while keeping every finding accessible.
- **Compact Initial Alert Queue:** Displaying the top 3 unreviewed alerts by default keeps the dashboard scannable while promoting the next highest-priority item as items are reviewed.
- **Slide-Over Drawer Drill-Down:** Inspecting a campaign from the table, an alert, or an insight preserves dashboard context and ignores table-local filters.
- **Table-Local Filtering:** Search, status filter, and sorting apply only to the comparison table and CSV export—never distorting portfolio KPIs or charts.
- **Sample-Size Safeguards:** Configurable demo heuristics (`>= 50` invites, `>= 15` accepted, `>= 10` replied) suppress misleading diagnoses on small denominators.
- **Deterministic Simulated Data:** Fixed UTC reference date (`2026-12-17`) and seeded Mulberry32 PRNG ensure reproducible analytics across runs and refreshes.

---

## F. Technology Stack

Verified from `package.json`:

| Layer | Package | Version |
| :--- | :--- | :--- |
| UI Framework | `react` / `react-dom` | `^19.3.1` |
| Language | `typescript` (`strict: true`) | `~6.0.3` |
| Build Tool | `vite` | `^8.4.3` |
| Styling | `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` |
| Charts | `recharts` | `^3.11.3` |
| Icons | `lucide-react` | `^1.94.0` |
| Utilities | `clsx` / `tailwind-merge` | `^2.1.1` / `^3.7.3` |
| Testing | `vitest` / `@testing-library/react` / `jsdom` | `^5.1.2` / `^16.3.3` / `^31.3.0` |
| Linting | `eslint` / `typescript-eslint` | `^10.17.0` / `^8.75.0` |

---

## G. Architecture

```mermaid
flowchart LR
  Data["Deterministic Mock Data\n(src/data/mockCampaigns.ts)"] --> Engine["Pure Analytics Engine\n(src/lib/analytics/*)"]
  Engine --> Intel["Rule-Based Intelligence\n(src/lib/analytics/insights.ts)"]
  Engine --> State["Dashboard State & Derived Selectors\n(src/App.tsx)"]
  Intel --> State
  State --> UI["Dashboard UI\n(KPIs, Chart, Funnel, Snapshots, Triage, Insights)"]
  State --> Table["Campaign Comparison\n(Search, Filter, Sort)"]
  Table --> CSV["Client-Side CSV Export\n(src/lib/analytics/csvExport.ts)"]
  UI --> Drawer["Lazy Campaign Detail Drawer\n(React.lazy + ErrorBoundary)"]
  Table --> Drawer
```

---

## H. Local Development

**Prerequisites:** Node.js `v22.22.2+` (verified on `v22.23.2`) and `npm` `10+`. No backend, API keys, or environment variables are required.

```bash
# Install exact locked dependencies
npm ci

# Start local development server
npm run dev

# Run ESLint
npm run lint

# Run Vitest unit and integration tests (non-interactive)
npm run test

# Type-check and build production bundle (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## I. Quality & Testing

- **Automated Tests:** `75` passing tests across `16` Vitest test files (`src/lib/analytics/*`, `src/lib/formatters.test.ts`, `src/components/**/*`).
- **Lint & Build:** `npm run lint` (`0` errors, `0` warnings) and `npm run build` (`tsc -b && vite build`) exit `0`.
- **Security Audit:** `npm audit` reports `0` known vulnerabilities.
- **Manual Browser Testing:** Developer-confirmed manual functional testing in a browser passed. Automated headless browser verification and screen-reader testing were not run; code coverage percentage is not measured via `--coverage`.

---

## J. AI-Assisted Development Workflow

This project was developed iteratively across 10 structured layers using **Google Antigravity** for AI-assisted implementation, paired with independent review checkpoints, targeted rectification prompts, and human product decisions:

1. Product research, PRD, and acceptance criteria
2. Frontend foundation, design system, and accessible shell
3. Deterministic mock dataset and pure analytics engine
4. Core dashboard visualizations (`KpiStrip`, `OutreachChart`, `ConversionFunnel`, `SnapshotSummary`)
5. Rule-based campaign intelligence & compact alert triage
6. Campaign comparison table, lazy detail drawer, and CSV export
7. Screenshot-driven visual polish, accessibility, and performance review
8. Functional QA, regression testing, and bug fixes
9. Documentation and production readiness *(current)*
10. GitHub PR, Vercel deployment, and Loom walkthrough *(pending)*

---

## K. Known Limitations & Future Improvements

- Simulated demo data only (`1,001` daily records across 6 campaigns); no backend, authentication, or LinkedIn API.
- Simplified same-period attribution model (`meetingsBooked <= repliedProspects <= acceptedInvitations <= invitationsSent`).
- Insight thresholds are illustrative demonstration heuristics, not industry benchmarks or statistical significance tests.
- Alert review state persists in local React session memory only (resets on full reload).
- Initial JS bundle (`~752 kB` raw / `~218 kB` gzipped) is dominated by Recharts + D3 above the fold; chart-level code splitting or alternative charting libraries are potential future optimizations.
- Automated browser testing (Playwright/Puppeteer) and committed viewport screenshots are not yet included; manual functional browser testing has been confirmed by the developer.

---

## L. Author & Documentation

**Author:** Harshit Mohanta — B.Tech Computer Science & Engineering (Software Product Engineering), Lovely Professional University × Kalvium.

For detailed research, methodology, QA evidence, and release checklists, see the [Documentation Index](docs/README.md).
