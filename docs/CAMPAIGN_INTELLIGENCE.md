# Campaign Intelligence: Rule-Based Insights & Needs Attention

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 19, 2026  
**Layer:** Layer 5 — Deterministic, Rule-Based Campaign Intelligence

---

## 1. Product Objective
Transform descriptive outreach analytics into a transparent **decision-support workspace** helping operators answer what is performing well, what requires investigation, where prospects drop off, and which unread conversations need attention.

> **Disclosure:** All insights and alerts are **deterministic, rule-based heuristics** computed from simulated demo data. This project does **not** use a live AI/LLM model, does **not** claim statistical significance or industry-validated benchmarks, and does **not** integrate with LinkedIn.

---

## 2. Intelligence Architecture
- Pure TypeScript modules under `src/lib/analytics/` with zero dependencies on React, Tailwind, Recharts, or browser APIs:
  - `insightConstants.ts` — centralized configurable thresholds and priority ordering.
  - `insightTypes.ts` — strict domain models and typed discriminated-union evidence objects.
  - `insightRules.ts` — individual pure rule evaluators.
  - `insights.ts` — public entry point `generateCampaignIntelligence(dashboardAnalytics)`.
- Exposed via `src/lib/analytics/index.ts`.

---

## 3. Threshold Constants (Illustrative Demo Heuristics)
Defined in `src/lib/analytics/insightConstants.ts`:
- `minInvitations`: `50`
- `minAccepted`: `15`
- `minReplied`: `10`
- `significantRateChangePP`: `3.0` (floating-point tolerance `PP_EPSILON = 1e-9`)
- `acceptanceBottleneckMax`: `0.25` (strictly `< 0.25`)
- `healthyAcceptanceMin`: `0.30` (`>= 0.30`)
- `postAcceptReplyThreshold`: `0.18` (strictly `< 0.18`)
- `meetingConversionThreshold`: `0.15` (strictly `< 0.15`)
- `unreadReplyBacklogMin`: `5` (`>= 5`)

*(No arbitrary pending-invitation saturation rule is included; pending invitations remain visible in Operational Snapshots.)*

---

## 4. Implemented Rules & Sample-Size Safeguards
| Rule ID | Trigger Condition | Sample-Size Guard | Category / Severity |
| :--- | :--- | :--- | :--- |
| `STRONGEST_CAMPAIGN` | Highest full-precision `overallReplyRate` strictly above weighted portfolio benchmark (max 1) | `>= 50` invites | `positive_performance` / `info` |
| `DECLINING_PERFORMANCE` | Acceptance or overall reply rate dropped by `>= 3.0 pp` (consolidated if both decline) | `>= 50` invites in **both** periods | `declining_performance` / `high` (reply) or `medium` (accept) |
| `POSITIVE_TREND` | Acceptance or overall reply rate improved by `>= 3.0 pp` (deduplicated vs `STRONGEST_CAMPAIGN` for reply rate) | `>= 50` invites in **both** periods | `positive_performance` / `info` |
| `ACCEPTANCE_BOTTLENECK` | Acceptance rate `< 25%` | `>= 50` invites | `conversion_opportunity` / `medium` |
| `HEALTHY_ACCEPT_LOW_REPLY` | Acceptance `>= 30%` (or `>=` portfolio accept) AND post-accept reply `< 18%` | `>= 50` invites & `>= 15` accepted | `conversion_opportunity` / `medium` |
| `POST_ACCEPT_REPLY_BOTTLENECK` | Post-accept reply `< 18%` (when `HEALTHY_ACCEPT_LOW_REPLY` does not apply) | `>= 15` accepted | `conversion_opportunity` / `medium` |
| `MEETING_CONVERSION_BOTTLENECK` | Meeting conversion `< 15%` | `>= 10` replied | `conversion_opportunity` / `medium` |
| `UNREAD_REPLIES_REVIEW` | `unreadReplies >= 5` OR (`status === 'paused'` AND `unreadReplies > 0`) | Eligible snapshot `isAvailable` | `operational_attention` / `high` (paused) or `medium` |
| `INSUFFICIENT_DATA` | Consolidated notice for any skipped rule due to low denominators | `< 50` invites / `< 15` accepted / `< 10` replied | `insufficient_data` / `info` |

---

## 5. Ranking, Tie-Breaking & Prioritization
- **Strongest Campaign Ranking:** Full-precision `overallReplyRate` desc → `repliedProspects` desc → `campaignId` asc. (In 30d, `SaaS Founders Outreach` at `78/713 = 0.109397` beats `Enterprise Decision Makers` at `7/64 = 0.109375`, both displayed as `10.9%`.)
- **Deterministic Ordering:** `declining_performance` → `operational_attention` → `conversion_opportunity` → `positive_performance` → `insufficient_data`, then `sortMagnitude` desc, `campaignId` asc, `ruleId` asc.

---

## 6. Deduplication & Stable Identifiers
- Dual acceptance + reply declines for one campaign consolidate into `metricScope: 'multiple'`.
- `HEALTHY_ACCEPT_LOW_REPLY` suppresses generic `POST_ACCEPT_REPLY_BOTTLENECK` for the same campaign.
- `STRONGEST_CAMPAIGN` suppresses overlapping `POSITIVE_TREND` for `overallReplyRate` on the same campaign.
- **ID Format:** `${ruleId}:${campaignId}:${metricScope}:${startDate}_${endDate}`.
- **Period Key:** `${dateRange}d:${startDate}_${endDate}` isolates local session review state across date ranges.

---

## 7. Review-State Semantics & Future Layer 6 Integration
- Mark reviewed, Undo, Show/Hide reviewed, and Reset affect **local UI session state only** (`reviewedByPeriod` in `App.tsx`). They never alter analytics data or imply LinkedIn actions.
- Each `CampaignInsight` carries `navigationTarget: { type: 'campaign_drawer'; campaignId }` for seamless Layer 6 integration (no dead buttons are rendered in Layer 5).

---

## 8. Non-Causal Interpretation Guidelines
- Findings describe observed patterns in simulated data and never assert causal proof.
- Inactive (`completed`/`paused`) winners never recommend restarting or scaling automatically.
- Declines never recommend increasing outreach volume as a fix.
