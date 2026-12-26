# Pull Request Draft

**Title:** `Build an actionable campaign analytics dashboard with explainable insights and campaign workflows`

## Summary
An independent, unofficial frontend concept built for the Ampliflow Frontend Vibe Code Internship application. Transforms deterministic simulated LinkedIn outreach data into weighted KPIs, trends, conversion funnels, prioritized alert triage, explainable rule-based insights, interactive campaign comparison, lazy-loaded campaign drill-down, and filtered CSV export.

## Product Motivation
Helps busy founders, sales reps, recruiters, and agencies move quickly from observing outreach metrics to identifying what requires attention and choosing relevant next actions—without fabricating AI claims or duplicating noisy alerts across panels.

## Main Features
- Global `7d` / `30d` / `90d` UTC reporting periods with non-overlapping previous-period comparisons (`%` and `pp`).
- 4 primary KPI cards, Recharts linear outreach chart (+ series toggles & accessible data table), 4-stage proportional conversion funnel, and point-in-time operational snapshots.
- Compact **Needs Attention** queue (top 3 unreviewed alerts by default, severity-first, period-isolated review/undo/reset).
- Strategic-first **Smart Insights** panel with `Include alerts` toggle, expandable evidence, and sample-size guards.
- Searchable, status-filterable, full-precision sortable **Campaign Comparison** table scoped locally (never distorting portfolio KPIs).
- Lazy-loaded **Campaign Detail Drawer** (`React.lazy` + `<Suspense>` + dedicated `ErrorBoundary`).
- RFC-4180 escaped, formula-injection-safe **CSV Export** for filtered and sorted campaign rows.

## Testing & QA
- `npm run lint`: Exit `0` (0 errors, 0 warnings)
- `npm run test`: Exit `0` (**16 test files, 75/75 tests passing**)
- `npm run build`: Exit `0` (`tsc -b && vite build`)
- `npm audit`: Exit `0` (`0 vulnerabilities`)
- Manual browser verification: **Developer-confirmed manual functional testing completed** *(automated headless browser checks and committed screenshots are not included)*

## Performance
- Initial JS: `752.40 kB` (`217.98 kB` gzipped) — dominated by above-the-fold Recharts + D3.
- Deferred JS (`CampaignDetailDrawer`): `7.07 kB` (`2.27 kB` gzipped).
- CSS: `29.61 kB` (`6.44 kB` gzipped).

## Screenshots
*Pending manual Chrome viewport captures (`docs/MANUAL_BROWSER_QA.md`).*

## Known Limitations
- Simulated demo data only; no backend, auth, or live LinkedIn API.
- Automated browser tests and committed viewport screenshots are not included in this PR; manual functional testing was confirmed by the developer.
