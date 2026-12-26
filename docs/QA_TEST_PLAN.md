# QA Test Plan: Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 19, 2026  
**Layer:** Layer 8 — Final Functional QA & Regression Testing

---

## 1. Test Scope
- Analytics engine calculations (`7d`, `30d`, `90d`, UTC boundaries, weighted rates, deltas, snapshots, funnel, time series).
- Rule-based campaign intelligence & alert triage (sample-size guards, severity order, deduplication, compact 3-alert queue, period-isolated review state).
- Campaign comparison table (search, status filter, sorting, empty state, reset, table-local scope).
- Lazy-loaded `CampaignDetailDrawer` (opening from table/alerts/insights, error-boundary protection, scroll reset, modal accessibility).
- CSV export (filtering, sorting, units, RFC-4180 escaping, formula-injection protection, object URL cleanup).
- Real-browser production preview QA across `1920×1080` through `320×640` (pending manual Chrome execution per `docs/MANUAL_BROWSER_QA.md`).

## 2. Test Environments
- **Automated:** Vitest `5.1.2` + React Testing Library `16.3.3` + `jsdom` `31.3.0`.
- **Static Analysis & Build:** ESLint `10.17.0`, TypeScript `6.0.3` (`strict: true`), Vite `8.4.4`.
- **Security:** `npm audit` (read-only).
- **Real Browser (Manual Release Gate):** Google Chrome / Microsoft Edge against `npm run preview`.
