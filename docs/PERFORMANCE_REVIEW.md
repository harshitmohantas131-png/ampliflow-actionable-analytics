# Performance Review: Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 19, 2026  
**Layer:** Layer 7 — Production Performance Review

---

## 1. Before-and-After Production Measurements
Measured directly from `npm run build` (`tsc -b && vite build`):

| Metric | Layer 6 Baseline | Layer 7 (Lazy Drawer) | Delta |
| :--- | ---: | ---: | ---: |
| **Initial JS (`index-*.js`)** | `754.31 kB` (`217.19 kB` gz) | `751.92 kB` (`217.81 kB` gz) | `-2.39 kB` raw / `+0.62 kB` gz |
| **Deferred JS (`CampaignDetailDrawer-*.js`)** | `0.00 kB` | `6.98 kB` (`2.23 kB` gz) | `+6.98 kB` deferred |
| **Total Generated JS** | `754.31 kB` (`217.19 kB` gz) | `758.90 kB` (`220.04 kB` gz) | `+4.59 kB` (new Layer 7 UI + lazy wrapper) |
| **Largest JS Chunk** | `754.31 kB` | `751.92 kB` | `-2.39 kB` |
| **CSS Output** | `28.80 kB` (`6.37 kB` gz) | `29.55 kB` (`6.42 kB` gz) | `+0.75 kB` |
| **Build Warnings** | Vite >500 kB chunk warning | Vite >500 kB chunk warning | Unchanged (not suppressed) |

---

## 2. Primary Bundle Contributors
- **Recharts + D3 Dependencies:** `OutreachChart` renders above-the-fold on initial load, so `recharts@3.11.3` and its `d3-*` transitive dependencies remain the primary contributor (~`430 kB` raw above the Layer 2 React + Tailwind + Lucide baseline of `270.74 kB`).
- **Application Code & Mock Data:** Remaining `~320 kB` covers React 19, Tailwind CSS v4 runtime classes, Lucide icons, the deterministic analytics engine, campaign intelligence rules, comparison table, and UI primitives.

---

## 3. Implemented Optimization & Trade-Offs
- **Lazy-Loaded `CampaignDetailDrawer`:** Deferred via `React.lazy()` + `<Suspense>` with a compact `role="status"` fallback (`Loading campaign details…`).
- **Honest Assessment:** Because `OutreachChart` is rendered immediately above the fold, splitting `CampaignDetailDrawer` reduces initial JS by only `2.39 kB` raw (and slightly increases gzipped overhead due to chunk-splitting runtime glue). It cleanly demonstrates interaction-based code splitting without adding unnecessary complexity or hiding Vite's >500 kB warning.
- **Deferred (Not Done in Layer 7):** Chart library replacement or manual vendor chunking (vendor chunk splitting alone does not reduce total transferred bytes for the initial dashboard route).
