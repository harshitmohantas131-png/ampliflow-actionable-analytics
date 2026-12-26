# Layer 1 & Layer 1.1 Self-Review: Product Research, Requirements and Implementation Blueprint

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 17, 2026  
**Verdict:** PASS — Layer 1.1 corrections complete; ready for independent review

---

## 1. Layer 1.1 Rectification Checklist

| Task | Status | Evidence |
| :--- | :--- | :--- |
| **Task 1: Correct Product Research & Differentiation** | PASS | Verified official URLs (`ampliflow.in/analytics`, `ampliflow.in/docs/analytics`, `ampliflow.in/blog/introducing-new-improved-analytics-for-ampliflow`, `ampliflow.in/blog/introducing-ampliflow-analytics-2-0`, `ampliflow.in/docs/integrations`). Reframed differentiation as proposed experience enhancements; added Claim-to-Source Reference table in `docs/PRODUCT_RESEARCH.md` Section 7; documented no authenticated inspection & optional screenshots in Section 8. |
| **Task 2: Strengthen Analytics Definitions** | PASS | `docs/PRD.md` Section 11 now specifies fixed `D_max`, inclusive UTC calendar-day boundaries, non-overlapping periods, missing activity days (`0`), missing snapshot dates (`<= endDate` or unavailable), zero-denominator rates (`null` → `—`), zero-baseline counts (`New`/`No baseline`, `No activity`), weighted aggregate rates, `pp` delta availability, same-period attribution disclaimer, and `status` as current demo metadata. |
| **Task 3: Define Explainable Insight Rules** | PASS | `docs/PRD.md` Section 11 defines all 6 deterministic rules (`STRONGEST_CAMPAIGN`, `DECLINING_PERFORMANCE`, `CONVERSION_BOTTLENECK`, `HEALTHY_ACCEPT_LOW_REPLY`, `UNREAD_REPLIES_REVIEW`, `INSUFFICIENT_DATA`), minimum sample sizes (`>= 50` invites, `>= 15` accepted, `>= 10` replied), `>= 3.0 pp` decline threshold, configurable demo constants, and non-causal phrasing. |
| **Task 4: Lock Filter Behaviour** | PASS | `docs/PRD.md` Section 9, `docs/IMPLEMENTATION_PLAN.md`, and `docs/ACCEPTANCE_CRITERIA.md` lock global date range vs. table-local search/status/sort, drawer scope, CSV export scope, and period-specific reviewed alert IDs (`${ruleId}:${campaignId}:${dateRange}`). |
| **Task 5: Record Approved Technical Decisions** | PASS | `docs/IMPLEMENTATION_PLAN.md` records TypeScript strict mode, Tailwind v4 preference (compatibility-checked), selective `shadcn/ui`, Recharts/Lucide/Vitest, retaining initialized versions where compatible, no blind `--force`, no global state library, deferred P2, and no proprietary UI reproduction. |
| **Task 6: Update Acceptance Criteria** | PASS | `docs/ACCEPTANCE_CRITERIA.md` preserves `AC-001`–`AC-030` and extends with `AC-031`–`AC-033`, covering weighted rates, zero-baseline deltas, UTC boundaries, snapshots, insight sample sizes, filter/CSV scope, and no unsupported claims. |
| **No Unauthorized Code / Dependency / Git Changes** | PASS | Only `docs/` files modified/created; zero changes to `src/`, `package.json`, configs, or Git history. |

---

## 2. Remaining Risks & Notes for Layer 2
- **Peer Dependency Verification:** React `19.3.1` + Vite `8.4.3` + TypeScript `6.0.3` compatibility with `@tailwindcss/vite`, `recharts`, and `vitest` must be verified cleanly before installing packages in Layer 2.
- **Documentation-Only Phase:** No application behavior has been implemented or tested yet; all `AC-*` items remain specifications to be verified in Layers 2–10.
