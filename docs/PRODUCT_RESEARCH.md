# Product Research: Ampliflow

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 17, 2026  
**Status:** Layer 1 — Product Research

---

## 1. Executive Summary

Ampliflow (`ampliflow.in`) is a cloud-based, AI-driven LinkedIn outreach and sales automation SaaS platform designed for founders, sales teams, recruiters, and agencies. Its public positioning emphasizes human-paced cloud execution, account safety guardrails, AI-assisted sequence drafting, a unified reply inbox with AI thread summaries, and an **Analytics 2.0** experience (combining high-level funnel metrics with an Activity page split into *Monitor* and *Performance* tabs).

This research establishes a verified baseline of Ampliflow's publicly documented capabilities and identifies a **design hypothesis** for an independent, unofficial frontend concept: while tracking raw counts, rates, and live execution logs answers *"what is happening?"*, busy operators often still need to manually synthesize multiple views to answer *"what requires attention right now?"* and *"what should I do next?"*. Our proposed concept focuses on bridging observation to prioritized, explainable action.

---

## 2. Product Overview

Based on publicly indexed pages from `ampliflow.in`:

- **Core Value Proposition:** Cloud-based LinkedIn outreach automation that runs safely within human-like pacing and daily limits without requiring a user's laptop or browser tab to stay open.
- **Key Differentiators Highlighted Publicly:**
  - **Account Safety Engine:** Randomized gaps between actions, configurable working hours, rigid daily safety caps, and automatic *pause-on-reply* so leads never receive automated follow-ups after responding.
  - **AI-First Workflow:** Plain-text AI campaign drafting, 61+ proven campaign templates across 9 outreach goals, AI conversation summaries in the Unified Inbox, and MCP integrations for external AI assistants (Claude, ChatGPT, Codex, Cursor).
  - **Pricing & Packaging (Publicly Listed):**
    - *Standard* (\$19/mo founding, \$39/mo regular): 5 active campaigns, up to 2,500 leads, multi-step sequences, unified inbox, lead CRM, Slack alerts, core safety engine.
    - *Pro* (\$39/mo founding, \$59/mo regular): Unlimited active campaigns, up to 10,000 leads, AI campaign drafting, webhooks, API keys, Zapier/Make/n8n, MCP integration, CSV export, lead tagging, manager account access.
    - *Agency* (\$99/mo): Unlimited teammates, 2 seats included, up to 50,000 leads, roles, one-click client/seat switching, dedicated onboarding.
  - Every plan includes a 7-day free trial.

---

## 3. Target Personas

Ampliflow's public messaging explicitly targets four primary customer segments:

1. **Founders (Founder-Led Sales)**
   - *Context:* Time-constrained solo operators or early-stage founders running outreach in ~90 minutes/week alongside product and fundraising.
   - *Primary Need:* High-signal overview of which campaigns are generating replies and booked calls without digging through spreadsheets or babysitting sequences.
   - *Key Sensitivity:* Personal LinkedIn account reputation and safety.

2. **Sales Teams / SDRs / AEs**
   - *Context:* B2B sales professionals running multi-step prospecting sequences across ICP segments.
   - *Primary Need:* Comparing message/sequence performance across campaigns, spotting acceptance or reply bottlenecks, and triaging warm replies quickly.

3. **Recruiters & Talent Sourcers**
   - *Context:* Technical and executive recruiters sourcing passive candidates on LinkedIn.
   - *Primary Need:* Monitoring candidate acceptance rates, response conversion, and pending invitation buildup while staying under LinkedIn's strict weekly/daily invitation caps.

4. **Lead Generation & Recruitment Agencies**
   - *Context:* Teams managing multiple client seats and high lead volumes (up to 50,000 leads on Agency tier).
   - *Primary Need:* Rapidly comparing campaign health across initiatives, diagnosing underperforming funnels, and exporting clean performance reports (CSV) for clients.

---

## 4. Verified Existing Capabilities

The following capabilities were verified via public search indexing of `ampliflow.in` (including Analytics 2.0, Unified Inbox, Sequence Builder, and Documentation pages):

| Area | Verified Publicly Documented Capabilities |
| :--- | :--- |
| **Main Dashboard Funnel** | High-level funnel tracking leads, invites sent/accepted, messages, replies, and booked meetings with period-over-period comparisons over selectable windows (e.g., 7, 14, or 30 days), acceptance & reply rates, pending invitations, unread replies, and top-performing campaigns. History depth scales by plan: 30-day (Standard), 90-day (Pro), 1-year (Agency). |
| **Analytics 2.0 — Activity (Monitor)** | Live status line (active vs. next scheduled action), account capacity & daily limits usage, working hours, account health, and chronological live activity feed highlighting actions held back/skipped/paused by the safety engine with explicit reasons. |
| **Analytics 2.0 — Activity (Performance)** | Campaign-level and step-by-step breakdown showing sent, accepted, and replied counts, step-specific reply rates, and a 7-day trend breakdown for invites, acceptances, and replies. |
| **Campaigns & Sequences** | Multi-step visual workflows (profile visits, connection invites, likes, endorsements, messages, InMails, waits, conditional branches), 61+ templates, AI-assisted drafting, and automatic pause-on-reply. |
| **Unified Inbox** | Centralized reply management with status tabs (*Needs reply*, *Interested*, *Booked*, *Done*, *Archived*), search/filters, AI thread summaries, and suggested next steps. |
| **Integrations & Export** | Slack alerts, signed webhooks (Zapier, Make, n8n), lead-level CSV export from the Leads page (Pro/Agency), developer API, and MCP server support (`mcp.ampliflow.in`) for AI assistants (Claude, ChatGPT, Codex, Cursor). |

---

## 5. Potential Product Improvement Opportunities (Proposed Experience Enhancements)

> **Note:** These opportunities represent **proposed experience enhancements** and **design hypotheses** for an independent concept—not verified missing features in Ampliflow's production product. Ampliflow already documents period-over-period funnel comparisons, 90-day+ history on Pro/Agency, campaign/step-level analytics, pending invitations/unread replies, lead-level CSV export, and AI assistant capabilities.

1. **Centralized Decision-Support Workflow**
   - *Enhancement:* Unify high-level KPIs, funnel diagnostics, operational alerts, and campaign drill-down into a single workspace organized around three operator questions (*What is working?*, *What requires attention?*, *What should I do next?*).

2. **Contextual Explanations of Metric Changes**
   - *Enhancement:* Pair every period-over-period delta (`%` for counts, `pp` for rates) with deterministic explanations of *which* campaign or funnel stage drove the change.

3. **Prioritized, Actionable Attention Queue**
   - *Enhancement:* Consolidate unread reply backlogs, pending invitation buildup, and significant rate drops into a single **Needs Attention** queue with local "Mark as reviewed" triage state and one-click campaign inspection.

4. **Transparent, Rule-Based Bottleneck Diagnostics**
   - *Enhancement:* Surface deterministic, configurable threshold rules (e.g., separating targeting/invite bottlenecks from post-acceptance messaging or meeting conversion bottlenecks) with explicit supporting metric evidence and sample-size guards.

5. **Campaign Comparison & Contextual Drill-Down**
   - *Enhancement:* Provide a searchable, status-filterable, sortable campaign comparison table paired with a slide-over **Campaign Detail Drawer** so operators can inspect campaign-level funnels and trends without losing dashboard context.

6. **Filtered Campaign-Level Analytics Export**
   - *Enhancement:* Complement Ampliflow's documented lead-level CSV export with a filtered **campaign-level summary CSV export** matching the active date range and table filters.

---

## 6. Proposed Differentiation

This unofficial concept differentiates itself through a **decision-support frontend experience** rather than claiming novel backend capabilities:

1. **What is working?** → Weighted aggregate KPI summary cards with previous-period deltas, time-series outreach chart, and sample-size-guarded campaign rankings.
2. **What requires attention?** → Prioritized *Needs Attention* alert queue (unread replies, pending invitation buildup, rate drops, paused campaigns with backlogs) with interactive "Mark as reviewed" state.
3. **What should I do next?** → Explainable, deterministic insight cards and campaign-level recommendations tied directly to funnel bottlenecks—using transparent rules and zero black-box AI claims.

Visual & UX differentiation:
- Restrained B2B SaaS editorial density (high-contrast typography, semantic status colors, crisp borders, zero glassmorphism or decorative clutter).
- Full transparency: clearly badged as an **Unofficial Concept** powered by **Deterministic Simulated Data**.

---

## 7. Research Sources & Claim-to-Source Reference

| Claim / Capability | Verification Status | Official Source URL |
| :--- | :--- | :--- |
| Cloud-based LinkedIn outreach, target personas (Founders, Sales, Recruiters, Agencies), account safety engine | Verified public | `https://ampliflow.in/` |
| Pricing tiers (Standard \$19 / 30d history, Pro \$39 / 90d history, Agency \$99 / 1yr history) | Verified public | `https://ampliflow.in/` |
| Main Dashboard funnel, period-over-period comparisons, pending invitations, unread replies, 7/14/30-day windows | Verified public | `https://ampliflow.in/analytics` |
| Analytics 2.0 Activity page (`Monitor` live feed & safety pauses; `Performance` step-level counts, reply rates, 7-day trends) | Verified public | `https://ampliflow.in/docs/analytics` |
| Analytics evolution: full funnel from invite to booked meetings, campaign & step-level optimization | Verified public | `https://ampliflow.in/blog/introducing-new-improved-analytics-for-ampliflow` |
| Analytics 2.0 release details (Monitor & Performance tabs, safety engine pause reasons) | Verified public | `https://ampliflow.in/blog/introducing-ampliflow-analytics-2-0` |
| Lead-level CSV export (Pro/Agency), signed webhooks (Zapier/Make/n8n), Slack alerts, API, MCP AI assistant (`mcp.ampliflow.in`) | Verified public | `https://ampliflow.in/docs/integrations` |

---

## 8. Assumptions and Research Limitations

1. **No Authenticated Production Screens Inspected:** Per project rules, no Ampliflow account was created and no authenticated production screens or private customer data were accessed.
2. **Live Browser Inspection Unavailable (Non-Blocking):** During Layer 1, Chrome DevTools remote debugging could not connect (`DevToolsActivePort` ENOENT). Live screenshots were not captured; per Layer 1.1 guidance, live screenshots are optional and not a blocker for proceeding.
3. **Public Documentation Granularity:** Publicly indexed pages describe features and high-level metrics but do not publish exact production SQL/aggregation formulas or cohort attribution logic. All metric definitions in our concept are explicitly documented as a **simplified simulated analytics model**.
4. **Absence of Public Detail ≠ Absence of Feature:** Proposed enhancements (e.g., rule-based bottleneck diagnostics, filtered campaign-level CSV export) are framed strictly as experience enhancements for this concept, not claims of missing production features.

