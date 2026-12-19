# Design System: Ampliflow – Actionable Analytics Dashboard

**Project:** Ampliflow – Actionable Analytics Dashboard (Independent, Unofficial Concept)  
**Author:** Harshit Mohanta  
**Date:** December 17, 2026  
**Implementation Status:** Layer 2 Foundation (Tokens, Primitives, Responsive Shell)

---

## 1. Design Philosophy
- **Decision-Support First:** Every visual element exists to help busy founders, sales reps, recruiters, and agencies answer *What is working?*, *What requires attention?*, and *What should I do next?*.
- **Restrained B2B SaaS Editorial Density:** Clean light surfaces, subtle `1px` neutral borders, minimal elevation, and crisp typographic hierarchy.
- **No Decorative Clutter:** Zero glassmorphism, zero gratuitous gradients, zero oversized marketing headings, and zero proprietary Ampliflow branding assets.

---

## 2. Visual Identity
- **Project Identity:** *Ampliflow Concept* — *Actionable Analytics*, paired with an original geometric indigo (`#4F46E5`) bar-chart icon (`public/favicon.svg` & `Sidebar.tsx`).
- **Disclosure:** Visibly badged as **Unofficial Concept • Demo Data** in the top bar (desktop/tablet), mobile sub-header, and sidebar demo workspace card.

---

## 3. Color Tokens and Semantic Meanings
Defined as CSS custom properties in `src/index.css`:

| Token | Value | Semantic Role |
| :--- | :--- | :--- |
| `--color-bg` | `#F8FAFC` | Main application canvas background |
| `--color-bg-subtle` | `#F1F5F9` | Subtle secondary surfaces & neutral badge fill |
| `--color-surface` | `#FFFFFF` | Card, sidebar, header, and input surface |
| `--color-surface-hover` | `#F8FAFC` | Interactive surface hover state |
| `--color-text-primary` | `#0F172A` | Headings, primary values, primary labels |
| `--color-text-secondary` | `#475569` | Body descriptions, secondary labels |
| `--color-text-muted` | `#64748B` | Captions, section kickers, placeholder text |
| `--color-border` | `#E2E8F0` | Card, sidebar, and header dividers |
| `--color-border-strong` | `#CBD5E1` | Input borders, outline buttons, dashed placeholders |
| `--color-accent` | `#4F46E5` | Primary brand accent & focus ring |
| `--color-accent-hover` | `#4338CA` | Primary button hover |
| `--color-accent-subtle` | `#EEF2FF` | Active navigation item background |
| `--color-accent-text` | `#3730A3` | Active navigation item text |
| `--color-success` / `-bg` / `-border` | `#15803D` / `#F0FDF4` / `#BBF7D0` | Positive deltas & healthy campaign states |
| `--color-warning` / `-bg` / `-border` | `#B45309` / `#FFFBEB` / `#FDE68A` | Moderate alerts & caution states |
| `--color-critical` / `-bg` / `-border` | `#DC2626` / `#FEF2F2` / `#FECACA` | High-priority attention & destructive actions |
| `--color-info` / `-bg` / `-border` | `#1D4ED8` / `#EFF6FF` / `#BFDBFE` | Informational & demo-workspace badges |

---

## 4. Typography Scale
- **Font Family:** System UI stack (`"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`) — zero external font network latency.
- **Base Size:** `14px` (`0.875rem`), line-height `1.5`.
- **Page Heading (`h1`):** `text-xl sm:text-2xl` (`20px–24px`), `font-semibold`, `tracking-tight`.
- **Section / Card Title (`h2`):** `text-sm` (`14px`), `font-semibold`, `tracking-tight`.
- **Metadata / Kickers:** `text-xs` (`12px`) and `text-[11px]` uppercase tracking-wider for sidebar group labels.
- **Numeric Alignment:** `.tabular-nums` (`font-variant-numeric: tabular-nums`) defined for all future KPIs, deltas, and table metrics.

---

## 5. Spacing System
- Built on Tailwind CSS v4's `4px` (`0.25rem`) scale:
  - Compact card padding: `px-4 pt-4 pb-2` (header), `px-4 pb-4` (content).
  - Grid gap: `gap-4` (`16px`).
  - Page container padding: `px-4 py-5 sm:px-6 lg:px-8` with `max-w-[1440px]`.
  - Sidebar width: `w-60` (`240px`) expanded, `w-16` (`64px`) collapsed.
  - Top bar height: `h-14` (`56px`).

---

## 6. Border and Shadow Conventions
- **Borders:** `1px solid var(--color-border)` for structural containers; `var(--color-border-strong)` for interactive inputs and outline controls.
- **Radii:** `--radius-sm` (`6px`), `--radius-md` (`8px`), `--radius-lg` (`10px`) — crisp, moderate corners.
- **Shadows:** Minimal `--shadow-xs` on cards/outline buttons; `--shadow-sm` on tooltips; `shadow-lg` reserved for modal drawers.

---

## 7. Layout Structure
- **AppShell (`src/components/layout/AppShell.tsx`):** Flex shell with sticky `Sidebar` on `md+`, sticky `TopBar`, `MobileNavDrawer` on `< md`, and centered `max-w-[1440px]` `<main id="main-content">`.
- **Dashboard Grid (`src/App.tsx`):**
  1. Full-width **KPI Overview** strip.
  2. `xl:grid-cols-12` split (`xl:col-span-8` Left: **Outreach Performance Chart** + **Conversion Funnel**; `xl:col-span-4` Right: **Needs Attention** + **Smart Insights**).
  3. Full-width **Campaign Comparison** section below.

---

## 8. Responsive Breakpoints
- **Desktop (`>= 1280px` / `xl`):** Full/collapsible sidebar, 8/4 two-column core workspace, full top bar badges.
- **Tablet (`768px – 1279px` / `md`):** Persistent collapsible sidebar, stacked single-column core workspace, full top bar.
- **Mobile (`< 768px`):** Sidebar hidden; accessible `MobileNavDrawer` (`role="dialog"`, `aria-modal="true"`) triggered from top-left menu button; full-width stacked content; `overflow-x: clip` prevents horizontal overflow.

---

## 9. UI Component Inventory
All implemented in `src/components/ui/`:
- **`Button.tsx`:** Variants `primary`, `secondary`, `outline`, `ghost`, `destructive`; sizes `sm`, `md`, `icon`; React 19 `ComponentPropsWithRef<'button'>` support.
- **`Badge.tsx`:** Variants `neutral`, `success`, `warning`, `critical`, `info`; optional `icon` slot so status is never conveyed by color alone.
- **`Card.tsx`:** `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`.
- **`Input.tsx`:** Accessible text input with hover, focus-visible, and disabled states.
- **`Separator.tsx`:** Semantic `role="separator"` horizontal/vertical divider.
- **`Tooltip.tsx`:** Lightweight hover/focus tooltip using `aria-describedby` and `role="tooltip"`.

---

## 10. Component Usage Guidelines
- Always import UI primitives via `@/components/ui/*`.
- Use `Button` with `size="icon"` and an explicit `aria-label` for icon-only actions.
- Pair `Badge` semantic variants with an icon or explicit text label.
- Use `cn()` from `@/lib/utils` for conditional class composition.

---

## 11. Accessibility Requirements
- **Landmarks & Skip Link:** `<header>`, `<aside>`, `<nav>`, `<main id="main-content" tabIndex={-1}>`, plus a keyboard-focusable "Skip to main content" link.
- **Focus Indicators:** Global `*:focus-visible` `2px solid #4F46E5` with `2px` offset.
- **Mobile Drawer:** `role="dialog"`, `aria-modal="true"`, `Tab`/`Shift+Tab` focus trap, `Escape` dismissal, background marked `inert`, body scroll lock, auto-closes on `>= 768px` viewport transition, focus moved to Close button on open and restored to Menu trigger on close, and scroll restored on close/unmount.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses transitions and animations.

---

## 12. Interaction-State Conventions
- Buttons and inputs support **default**, **hover**, **focus-visible**, **active**, and **disabled** (`opacity-50 pointer-events-none`) states.
- Planned future controls in Layer 2 (Date range, Export CSV) are explicitly `disabled` native buttons with descriptive `aria-label` and `title` attributes, rather than relying on unreachable hover/focus tooltips.

---

## 13. Examples of Intended Design Patterns
- **Placeholder Pattern (`SectionPlaceholder.tsx`):** Layer 2 uses dashed-border placeholder containers inside `Card` primitives with target-layer badges (`Layer 3–4`, `Layer 4`, `Layer 5`, `Layer 6`) so layout hierarchy is verifiable without fabricating metrics.
- **Temporary Development Labels:** Labels such as `Smart Insights L5`, `Campaigns L6`, `Upcoming Sections`, `Layer 2 Foundation`, and `Layout foundation ready — awaiting Layer 3 analytics engine` are strictly temporary development scaffolding and must be removed or replaced by functional UI before final production release.

---

## 14. Layer 4 Dashboard Components & Data Flow
- **Data Flow:** `App.tsx` (`DashboardView`) holds `dateRange: DateRangeDays` (default `30`) and derives `DashboardAnalytics` via `useMemo(() => getDashboardAnalytics(campaigns, dateRange), [campaigns, dateRange])` from `MOCK_CAMPAIGNS` (6 campaigns, `1,001` generated daily records).
- **`DateRangeSelector.tsx`:** Accessible `role="group"` segmented control (`7d`, `30d`, `90d`) with `aria-pressed` states.
- **`MetricCard.tsx` & `KpiStrip.tsx`:** Four primary KPIs (`Invitations Sent`, `Acceptance Rate`, `Overall Reply Rate`, `Meetings Booked`) with `tabular-nums`, `Tooltip` metric definitions, neutral volume delta styling on `Invitations Sent`, and `src/lib/formatters.ts` formatting (`%`, `pp`, `—`, `New`, `No activity`, `Unavailable`).
- **`OutreachChart.tsx`:** Recharts `LineChart` (`type="linear"` for discrete daily counts) inside `ResponsiveContainer` (`h-[240px] sm:h-[260px]`) with interactive series toggles (`aria-pressed`), range-aware X-axis tick intervals (`0` for 7d, `4` for 30d, `13` for 90d), `isAnimationActive={false}`, custom UTC tooltip, and an expandable accessible `<table>` (`Data table`).
- **`ConversionFunnel.tsx`:** Four-stage horizontal bar funnel with strictly proportional bar widths (`count / initialCount`), explicit `"from previous stage"` conversion labels, and stage drop-off counts.
- **`SnapshotSummary.tsx`:** Point-in-time `Pending Invitations` and `Unread Replies` rendered as a 2-up `sm:grid-cols-2` card grid with explicit `As of Dec 17, 2026` badge and partial coverage warnings.
- **`ErrorBoundary.tsx`:** Class error boundary wrapping the main workspace.
- **`NeedsAttention.tsx`:** Displays compact queue of top **3** unreviewed alerts by default with `unreviewed` + `high priority` badges, `aria-live="polite"` count summary, `Show all N alerts` / `Show fewer alerts` toggle, `Mark reviewed`, `Undo`, `Show reviewed`, and `Reset`.
- **`SmartInsights.tsx`:** Strategic-first default (`positive_performance`, `conversion_opportunity`, `insufficient_data`) to avoid duplicating operational alerts; includes `Include alerts (N)` / `Strategic only` toggle, `Show evidence`, `Show more / Show less`, and `Inspect campaign`.
- **`CampaignDetailDrawer.tsx`:** Lazy-loaded via `React.lazy` + `<Suspense>` on user interaction (`6.98 kB` deferred chunk). Single modal instance gated by `selectedCampaignId !== null`.
- **Approved Information Architecture:** Heading & UTC period → `KpiStrip` → `OutreachChart` + `ConversionFunnel` → `SnapshotSummary` → `NeedsAttention` + `SmartInsights` → `CampaignComparison`.

