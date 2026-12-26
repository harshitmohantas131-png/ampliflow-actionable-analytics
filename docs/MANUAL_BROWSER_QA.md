# Manual Browser QA Checklist

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Target URL:** Run `npm run build && npm run preview` and open the preview URL (typically `http://localhost:4173`) to verify the **production bundle** (not only the Vite dev server).

> **Status (December 26, 2026):** **Developer-confirmed manual functional testing complete** — Harshit manually tested the application in a browser and confirmed that the tested functionality works correctly. Automated headless browser verification, committed screenshots, and itemized per-viewport `scrollWidth` / console logs / downloaded CSV inspection logs are **not** included in this repository.

Because automated Chrome DevTools remote debugging (`DevToolsActivePort` ENOENT) was unavailable in the agent environment, use the checklist below if performing additional post-deployment smoke tests on Vercel:

---

## 1. Viewport & Overflow Matrix
Resize DevTools Device Toolbar to each CSS viewport and verify `document.documentElement.scrollWidth <= document.documentElement.clientWidth` in the Console:

- [ ] `1920 × 1080` — 4 KPI cards in 1 row; Chart & Funnel side-by-side; 2 Snapshots side-by-side; Needs Attention & Smart Insights side-by-side; full-width Campaign table.
- [ ] `1440 × 900` — Same balanced desktop grid; no cramped labels.
- [ ] `1280 × 800` — 4 KPI cards in 1 row; Chart & Funnel side-by-side.
- [ ] `1024 × 768` — 2×2 KPI grid; stacked Chart & Funnel; horizontal scroll hint visible on narrow tables.
- [ ] `768 × 1024` — Persistent/collapsible sidebar; no clipped text or overlapping controls.
- [ ] `390 × 844` — Mobile menu drawer opens/closes; single-column KPI cards; zero document-level horizontal overflow.
- [ ] `320 × 640` — Stress test: header, date selector, badges, cards remain legible without clipping.

---

## 2. Core Interactive Workflows
- [ ] Switch `Last 7 days`, `Last 30 days`, `Last 90 days` — verify KPIs, chart, funnel, alerts, insights, and table update synchronously while point-in-time snapshots remain `As of Dec 17, 2026`.
- [ ] Hover Recharts line chart — verify tooltip shows exact UTC date and counts; toggle series buttons; expand `Data table`.
- [ ] **Needs Attention:** Verify **3** highest-priority alerts appear by default (`2 high priority`), click `Show all 9 alerts`, mark one reviewed, click `Show reviewed`, click `Undo`, click `Reset`, switch `30d → 90d → 30d` to confirm period isolation.
- [ ] **Smart Insights:** Verify default shows strategic findings without repeating unread alerts; click `Include alerts` to view all findings; click `Show evidence`.
- [ ] **Campaign Table:** Search `Recruiter`, filter `Paused`/`Active`, sort by `Overall reply rate` asc/desc, click `Reset filters`.
- [ ] **Campaign Detail Drawer:** Open from table, Needs Attention, and Smart Insights; confirm **exactly one** drawer renders (note: full-page stitching extensions can visually repeat `position: fixed` drawers); verify internal scrolling, no background scroll, `Escape` dismissal, and focus restoration.
- [ ] **CSV Export:** Filter to `Recruiter`, click `Export CSV`, open downloaded `.csv` and confirm only `recruiter-outreach` row is exported with valid numbers and headers.
- [ ] **Console:** Confirm zero runtime errors or unhandled warnings.

---

## 3. Recommended Screenshots
Capture **standard viewport screenshots** (not stitched full-page screenshots for the modal drawer):
- `docs/screenshots/layer-07-desktop.png` (`1440 × 900`)
- `docs/screenshots/layer-07-tablet.png` (`768 × 1024`)
- `docs/screenshots/layer-07-mobile.png` (`390 × 844`)
- `docs/screenshots/layer-07-drawer.png` (`1440 × 900` with drawer open)
