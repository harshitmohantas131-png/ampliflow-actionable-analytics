import {
  Activity,
  AlertTriangle,
  Filter,
  FlaskConical,
  Gauge,
  Lightbulb,
  Table2,
} from 'lucide-react'
import { SectionPlaceholder } from '@/components/dashboard/SectionPlaceholder'
import { AppShell } from '@/components/layout/AppShell'
import { Badge } from '@/components/ui/Badge'

export function App() {
  return (
    <AppShell>
      {/* Page Heading & Concept Disclosure */}
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-2xl">
            Campaign Analytics
          </h1>
          <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
            Actionable outreach workspace designed to answer what is working, what requires
            attention, and what to do next.
          </p>
        </div>

        <Badge
          variant="info"
          icon={<FlaskConical className="h-3 w-3" />}
          className="self-start sm:hidden"
        >
          Unofficial Concept • Demo Data
        </Badge>
      </div>

      {/* Layer 2 Responsive Dashboard Grid Foundation */}
      <div className="space-y-4">
        {/* 1. KPI Overview Strip */}
        <section aria-label="KPI overview placeholder">
          <SectionPlaceholder
            title="KPI Overview"
            description="Weighted period totals, acceptance & reply rates, previous-period deltas, and point-in-time snapshot counters."
            targetLayer="Layer 3–4"
            icon={<Gauge className="h-4 w-4" />}
            minHeightClass="min-h-[96px]"
          />
        </section>

        {/* 2. Core 2-Column Workspace (8 / 4 split on 1280px+ desktop) */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Left Column: Chart + Funnel */}
          <div className="space-y-4 xl:col-span-8">
            <section aria-label="Outreach performance chart placeholder">
              <SectionPlaceholder
                title="Outreach Performance Chart"
                description="Daily time-series visualization of invitations sent, accepted, unique replies, and meetings booked."
                targetLayer="Layer 4"
                icon={<Activity className="h-4 w-4" />}
                minHeightClass="min-h-[240px]"
              />
            </section>

            <section aria-label="Conversion funnel placeholder">
              <SectionPlaceholder
                title="Conversion Funnel"
                description="Four-stage outreach funnel (Sent → Accepted → Replied → Meetings Booked) with stage-to-stage conversion rates."
                targetLayer="Layer 4"
                icon={<Filter className="h-4 w-4" />}
                minHeightClass="min-h-[160px]"
              />
            </section>
          </div>

          {/* Right Column: Needs Attention + Smart Insights */}
          <div className="space-y-4 xl:col-span-4">
            <section aria-label="Needs attention placeholder">
              <SectionPlaceholder
                title="Needs Attention"
                description="Prioritized queue for unread reply backlogs, pending invite saturation, and significant rate drops."
                targetLayer="Layer 5"
                icon={<AlertTriangle className="h-4 w-4" />}
                minHeightClass="min-h-[190px]"
              />
            </section>

            <section aria-label="Smart insights placeholder">
              <SectionPlaceholder
                title="Smart Insights"
                description="Explainable, rule-based bottleneck diagnostics and recommended next actions with sample-size guards."
                targetLayer="Layer 5"
                icon={<Lightbulb className="h-4 w-4" />}
                minHeightClass="min-h-[210px]"
              />
            </section>
          </div>
        </div>

        {/* 3. Campaign Comparison Table */}
        <section aria-label="Campaign comparison placeholder">
          <SectionPlaceholder
            title="Campaign Comparison"
            description="Searchable, status-filterable, sortable campaign table with slide-over detail drawer and CSV export."
            targetLayer="Layer 6"
            icon={<Table2 className="h-4 w-4" />}
            minHeightClass="min-h-[180px]"
          />
        </section>
      </div>
    </AppShell>
  )
}

export default App
