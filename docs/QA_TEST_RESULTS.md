# QA Test Results: Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 19, 2026

---

## 1. Command Summary
| Command | Exit Code | Result |
| :--- | ---: | :--- |
| `npm run lint` | `0` | 0 errors, 0 warnings |
| `npm run test` (outside sandbox) | `0` | **16 test files passed, 75/75 tests passed** |
| `npm run build` | `0` | `index-CV3oZQRi.js` `752.40 kB` (`217.98 kB` gz), `CampaignDetailDrawer-Bqf66TzZ.js` `7.07 kB` (`2.27 kB` gz), `index-0ZKbjAV_.css` `29.61 kB` (`6.44 kB` gz) |
| `npm ls --depth=0` | `0` | Clean dependency tree |
| `npm audit` | `0` | `found 0 vulnerabilities` |
| `git diff --check` | `0` | No whitespace errors |

## 2. Defect Found & Fixed in Layer 8
- **Defect QA-001 (Medium — Modal Error Recovery):** `CampaignDetailDrawer` (lazy-loaded) was rendered outside `<ErrorBoundary>` in `src/App.tsx`. If the lazy chunk failed to load or threw during render, `externalModalOpen` remained `true`, leaving the background permanently `inert` and scroll-locked.
  - **Fix:** Extended `ErrorBoundary.tsx` with `onReset` / customizable fallback props and wrapped the lazy `<Suspense><CampaignDetailDrawer /></Suspense>` in its own `<ErrorBoundary>` whose `Close drawer` button clears `selectedCampaignId`.
- **Defect QA-002 (Low — Drawer Scroll Position):** Switching campaigns while the drawer remained open did not reset scroll offset to the top.
  - **Fix:** Added `scrollContainerRef` reset (`scrollTop = 0`) on `campaign` change inside `CampaignDetailDrawer.tsx`.

## 3. Acceptance Criteria Traceability (Summary)
> **Browser Testing Note:** Harshit manually tested the application in a browser and confirmed that the tested functionality works correctly (**developer-confirmed manual functional testing**). Automated browser testing (Playwright/DevTools), committed screenshots, and itemized per-viewport `scrollWidth` / console / CSV file logs remain outside the automated suite.

| Area | Criteria | Automated Evidence | Browser Evidence | Status |
| :--- | :--- | :--- | :--- | :--- |
| Core Dashboard & Date Range | `AC-001`–`AC-003` | `AppShell.test.tsx`, `Dashboard.test.tsx` | Developer-confirmed manual functional testing | PASS (auto + manual functional) |
| Analytics Correctness | `AC-004`–`AC-010` | `dateRange`, `aggregationAndRates`, `comparisons`, `snapshots`, `funnelAndTimeSeries`, `dashboardAndData`, `qaRegression` | N/A | PASS |
| Table, Drawer, CSV & Insights | `AC-014`–`AC-018`, `AC-031`–`AC-033` | `insights.test.ts`, `campaignTableAndCsv.test.ts`, `Intelligence.test.tsx`, `CampaignWorkflows.test.tsx`, `DrawerReliability.test.tsx`, `qaRegression.test.ts` | Developer-confirmed manual functional testing (downloaded file contents not logged) | PASS (auto + manual functional) |
| Responsiveness & A11y | `AC-019`–`AC-024` | `AppShell.test.tsx` (simulated DOM) | Automated browser matrix not executed | PASS (code/DOM) / NOT VERIFIED (automated browser) |
| Testing & Build | `AC-027`–`AC-028` | `lint`, `test` (75/75), `build`, `audit` all Exit `0` | N/A | PASS |
