# Implementation Plan & Technical Architecture: Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 17, 2026

---

## Technical Architecture Overview

### Repository Baseline & Setup Concerns (From Layer 1 Audit)
- **Initialized Stack:** React `^19.3.1`, React DOM `^19.3.1`, Vite `^8.4.3`, TypeScript `~6.0.3`, ESLint `^10.17.0` (flat config), `npm` (`package-lock.json`).
- **Missing Preferred Packages (to install in Layer 2):** `tailwindcss` (v4 Vite plugin or v3), `recharts`, `lucide-react`, `vitest` (and `@testing-library/react` / `jsdom` if component tests are added), plus `clsx` / `tailwind-merge` for clean component styling.
- **TypeScript Strictness Concern:** `tsconfig.app.json` and `tsconfig.node.json` currently do **not** enable `"strict": true`. In Layer 2, we will enable `"strict": true` to guarantee strict typing across the analytics engine and UI components.
- **Peer Dependency Risk:** React `19.3.1` + Vite `8.4.3` + TypeScript `6.0.3` are cutting-edge; we will verify Recharts and Vitest compatibility upon installation in Layer 2.

### Proposed Folder Structure
```text
src/
├── components/
│   ├── ui/                  # Reusable primitives (Card, Badge, Button, Drawer, EmptyState, Skeleton)
│   ├── layout/              # AppShell, Sidebar, TopBar, MobileNavDrawer, ConceptBanner
│   ├── dashboard/           # KpiStrip, OutreachChart, ConversionFunnel, NeedsAttentionPanel, InsightsPanel
│   └── campaigns/           # CampaignTable, CampaignDetailDrawer
├── data/
│   └── mockCampaigns.ts     # Deterministic seeded generator (6+ campaigns, 180 days)
├── lib/
│   ├── analytics/
│   │   ├── types.ts         # Strict interfaces for Campaigns, DailyRecords, Metrics, Insights, Alerts
│   │   ├── calculations.ts  # Period filtering, KPIs, deltas, funnel, snapshot handling
│   │   ├── insights.ts      # Deterministic bottleneck detection, rankings, Needs Attention rules
│   │   └── csvExport.ts     # RFC-4180 safe CSV serialization
│   └── utils.ts             # Formatting helpers (%, pp, counts, dates, cn)
├── App.tsx                  # Top-level state ownership (dateRange, filters, selectedCampaignId, reviewedAlertIds)
├── main.tsx
└── index.css                # Design tokens & Tailwind CSS configuration
```

### Approved Technical Decisions (Locked for Layer 2+)
- **TypeScript Strict Mode:** Enable `"strict": true` in `tsconfig.app.json` and `tsconfig.node.json`.
- **Styling:** Prefer Tailwind CSS v4 using its official Vite integration (`@tailwindcss/vite`), subject to actual version compatibility with Vite 8.
- **UI Primitives:** Use `shadcn/ui` selectively where helpful (e.g., accessible Drawer/Sheet, Tooltip, Badge patterns), not indiscriminately.
- **Core Libraries:** Use `recharts`, `lucide-react`, and `vitest`.
- **Framework Retention & Dependency Hygiene:** Retain initialized framework versions (`React 19.3.1`, `Vite 8.4.3`, `TypeScript ~6.0.3`, `ESLint 10.17.0`) where compatible. Before installing any dependency in Layer 2, verify actual package versions, peer dependencies, and Node `v22.23.2` requirements; **do not blindly force dependency installation**.
- **State Management:** Keep state local to `App.tsx` + `useMemo` derived analytics; do **not** add Redux/Zustand or any global state management library unless a demonstrated requirement emerges.
- **Scope Discipline:** Defer P2 enhancements (optional theme switching and additional visualizations) until all P0 and P1 criteria pass.
- **Design & Research Boundaries:** Do not reproduce Ampliflow's proprietary production interface; proceed without authenticated product screenshots.

### Data Flow & State Ownership
- **Single Source of Truth:** `mockCampaigns.ts` exports deterministic campaign data anchored to a fixed dataset reference date (`D_max`). `App.tsx` holds minimal UI state (`dateRange: 7 | 30 | 90`, `searchQuery`, `statusFilter`, `sortConfig`, `selectedCampaignId`, `reviewedAlertIds`).
- **Locked Filter Scope:**
  - `dateRange` is **global** (updates KPIs, chart, funnel, campaign table, drawer, insights, Needs Attention, and CSV export).
  - `searchQuery` and `statusFilter` are **table-local** (affect campaign table rows and CSV export only; do not alter KPIs, chart, or funnel).
  - `sortConfig` affects **table row ordering** (and CSV row order) only.
  - `reviewedAlertIds` uses stable, period-specific identifiers (`${ruleId}:${campaignId}:${dateRange}`) in local demo state.
- **Derived State via `useMemo`:** All KPIs (using weighted aggregate rates), previous-period deltas, chart series, funnel stages, campaign table rows, Needs Attention alerts, and explainable insights are derived synchronously via pure functions in `src/lib/analytics/`.
- **Deployment Architecture:** Static SPA build (`npm run build` → `dist/`) deployed to Vercel with zero server dependencies.

---

## 10-Layer Implementation Roadmap

### Layer 1: Product Research and Planning (Current)
- **Objective:** Audit repository, research Ampliflow publicly, define product problem/scope/methodology, and produce PRD, Implementation Plan, and Acceptance Criteria.
- **Scope:** Read-only repo inspection, public research, documentation authoring in `docs/`.
- **Dependencies:** None.
- **Expected Deliverables:** `docs/PRODUCT_RESEARCH.md`, `docs/PRD.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/ACCEPTANCE_CRITERIA.md`, `docs/reviews/LAYER_01_REVIEW.md`.
- **Acceptance Criteria:** All Layer 1 docs complete, internally consistent, no app code modified.
- **Testing Requirements:** Baseline `npm run lint` and `npm run build` verified.
- **Risks:** Browser DevTools unavailable; mitigated via web search and explicit limitation logging.
- **Explicit Stopping Point:** Stop after Layer 1 review report; await user approval before Layer 2.

---

### Layer 2: Frontend Foundation, Architecture and Design System
- **Objective:** Install required dependencies, enable strict TypeScript, configure Tailwind CSS design tokens, and scaffold the folder structure and reusable UI primitives.
- **Scope:** Install `tailwindcss`, `lucide-react`, `recharts`, `vitest`, `clsx`, `tailwind-merge`; enable `"strict": true` in `tsconfig.app.json`; define semantic color/typography tokens in `src/index.css`; build `src/components/ui/` primitives and `AppShell`.
- **Dependencies:** Layer 1 approved.
- **Expected Deliverables:** Updated `package.json`, `tsconfig.app.json`, `src/index.css`, `src/components/ui/*`, `src/components/layout/AppShell.tsx`.
- **Acceptance Criteria:** App shell renders cleanly with "Unofficial Concept • Demo Data" badge; `npm run lint` and `npm run build` pass.
- **Testing Requirements:** Verify `vitest` executes a sanity test cleanly.
- **Risks:** Peer dependency conflicts with React 19 / Vite 8; use `--legacy-peer-deps` only if verified safe, or compatible package versions.
- **Explicit Stopping Point:** Stop and verify build/lint/shell rendering before building the analytics engine.

---

### Layer 3: Mock Data and Analytics Calculation Engine
- **Objective:** Implement the typed data model, deterministic 180-day generator (6+ campaigns), pure analytics calculation functions, and comprehensive Vitest unit tests.
- **Scope:** `src/lib/analytics/types.ts`, `src/data/mockCampaigns.ts`, `src/lib/analytics/calculations.ts`, `src/lib/analytics/csvExport.ts`.
- **Dependencies:** Layer 2 complete.
- **Expected Deliverables:** Typed mock dataset (6+ campaigns, 180 days, funnel invariant enforced) + pure calculation module + unit test suite.
- **Acceptance Criteria:** AC-003, AC-004, AC-005, AC-006 pass; zero `NaN`/`Infinity`; snapshots never summed across days.
- **Testing Requirements:** Vitest unit tests covering 7d/30d/90d boundaries, previous-period deltas (`%` and `pp`), division-by-zero, missing days, snapshot aggregation, and funnel invariant.
- **Risks:** Off-by-one errors in date range slicing; mitigated with explicit boundary unit tests.
- **Explicit Stopping Point:** Stop and verify 100% Vitest pass rate before building UI charts.

---

### Layer 4: Core Dashboard UI and Data Visualization
- **Objective:** Build the KPI Summary Strip, Outreach Performance Chart (Recharts), and 4-Stage Conversion Funnel wired to the Date-Range Selector.
- **Scope:** `KpiStrip.tsx`, `OutreachChart.tsx`, `ConversionFunnel.tsx`, `DateRangeSelector.tsx`.
- **Dependencies:** Layer 3 complete.
- **Expected Deliverables:** Interactive KPI cards with previous-period deltas, toggleable time-series chart with custom tooltips, and 4-stage funnel.
- **Acceptance Criteria:** Switching `7d` / `30d` / `90d` updates all KPIs, chart series, and funnel stages synchronously.
- **Testing Requirements:** `npm run lint`, `npm run build`, and visual verification across desktop/mobile widths.
- **Risks:** Recharts responsive container sizing quirks; test inside flex/grid containers.
- **Explicit Stopping Point:** Stop and review core visualization accuracy before adding intelligence rules.

---

### Layer 5: Campaign Intelligence and Actionable Insights
- **Objective:** Implement deterministic bottleneck detection, campaign ranking, the **Needs Attention** panel (with reviewed-alert state), and explainable insight cards.
- **Scope:** `src/lib/analytics/insights.ts`, `NeedsAttentionPanel.tsx`, `InsightsPanel.tsx`, unit tests for insight rules.
- **Dependencies:** Layer 3 & Layer 4 complete.
- **Expected Deliverables:** Rule-based intelligence engine + UI panels answering *"What requires attention?"* and *"What should I do next?"*.
- **Acceptance Criteria:** Alerts and insights accurately reflect underlying campaign metrics; marking alerts as reviewed persists in session state and updates counts.
- **Testing Requirements:** Vitest unit tests for all bottleneck thresholds and Needs Attention triggers.
- **Risks:** Overly noisy alerts; calibrate thresholds so 2–4 high-signal alerts appear by default.
- **Explicit Stopping Point:** Stop and verify insight explainability and alert triage UX.

---

### Layer 6: Interactive Features and Campaign Details
- **Objective:** Build the searchable, filterable, sortable Campaign Comparison Table, the slide-over Campaign Detail Drawer, and CSV export.
- **Scope:** `CampaignTable.tsx`, `CampaignDetailDrawer.tsx`, CSV export button, empty states.
- **Dependencies:** Layer 4 & Layer 5 complete.
- **Expected Deliverables:** Full table interaction, drawer drill-down with campaign-specific funnel/trend/recommendations, and working CSV download.
- **Acceptance Criteria:** Search, status filter, multi-column sort, drawer open/close (`Escape` + backdrop), and CSV export all work without errors.
- **Testing Requirements:** Unit test CSV escaping; manual/automated verification of filter/sort/drawer states.
- **Risks:** Focus trapping or scroll lock issues in drawer; implement clean `Escape` handler and `aria-modal`.
- **Explicit Stopping Point:** Stop and verify end-to-end interactive flows.

---

### Layer 7: Visual Refinement, Responsiveness and Accessibility
- **Objective:** Polish spacing, typography, tabular numerals, mobile navigation drawer, keyboard accessibility, loading/error states, and WCAG AA contrast.
- **Scope:** `MobileNavDrawer.tsx`, `ErrorBoundary.tsx`, skeleton loading states, responsive breakpoints (`<768px`, `768–1279px`, `>=1280px`), ARIA audit.
- **Dependencies:** Layer 6 complete.
- **Expected Deliverables:** Polished responsive layout, mobile nav, accessible controls, clean empty/loading/error states.
- **Acceptance Criteria:** Zero horizontal overflow on 375px mobile; full keyboard navigation; contrast verified.
- **Testing Requirements:** Viewport testing (375px, 768px, 1280px+) and keyboard-only walkthrough.
- **Risks:** Table crowding on mobile; use responsive horizontal scroll or compact card/column priorities.
- **Explicit Stopping Point:** Stop and review visual polish and accessibility compliance.

---

### Layer 8: Functional Testing, Bug Fixes and Code Review
- **Objective:** Run full regression testing, fix any edge-case bugs, audit code quality/duplication, and verify all Acceptance Criteria (`AC-001` through `AC-026`).
- **Scope:** Full Vitest suite, ESLint, TypeScript build, edge-case audit, code cleanup.
- **Dependencies:** Layer 7 complete.
- **Expected Deliverables:** Passing test suite, clean lint/build, bug fixes, Layer 8 review log.
- **Acceptance Criteria:** Zero lint warnings/errors, zero TypeScript errors, 100% P0/P1 acceptance criteria verified.
- **Testing Requirements:** `npm run lint`, `npm run build`, `npx vitest run`.
- **Risks:** Last-minute regressions; re-run full suite after final edit.
- **Explicit Stopping Point:** Stop and confirm readiness for documentation & release.

---

### Layer 9: Documentation and Production Readiness
- **Objective:** Finalize `README.md` with project overview, architecture, methodology disclaimer, setup instructions, and screenshots; verify production build.
- **Scope:** `README.md`, `index.html` title/meta, final `vite build` & `vite preview` check.
- **Dependencies:** Layer 8 complete.
- **Expected Deliverables:** Complete `README.md` and production-ready `dist/` build.
- **Acceptance Criteria:** Documentation matches actual implemented features and file paths.
- **Testing Requirements:** Clean `npm run build` and `npm run preview` smoke check.
- **Risks:** Stale docs; verify every command and file path against repo.
- **Explicit Stopping Point:** Stop and review before deployment.

---

### Layer 10: GitHub PR, Vercel Deployment and Loom Walkthrough
- **Objective:** Push branch, open GitHub Pull Request, deploy live preview to Vercel, and record Loom walkthrough for the Ampliflow internship application.
- **Scope:** Git commit/push (with user approval), PR description, Vercel deployment verification, Loom script/recording.
- **Dependencies:** Layer 9 complete.
- **Expected Deliverables:** Live Vercel URL, GitHub PR, Loom walkthrough.
- **Acceptance Criteria:** Deployed Vercel URL loads cleanly with zero console errors; PR and Loom accurately present the concept.
- **Testing Requirements:** Smoke test live Vercel URL on desktop and mobile.
- **Risks:** Build path or SPA routing issues on Vercel; verify `vercel.json` or static build settings if needed.
- **Explicit Stopping Point:** Final submission ready.

