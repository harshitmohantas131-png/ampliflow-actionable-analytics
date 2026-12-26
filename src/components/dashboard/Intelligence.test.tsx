import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { DashboardView } from '@/App'

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

describe('Layer 5 & 7 SmartInsights & NeedsAttention Integration', () => {
  it('shows strategic Smart Insights by default and toggles all findings including operational alerts', () => {
    render(<DashboardView />)

    const insightsCard = document.getElementById('smart-insights')!
    expect(within(insightsCard).getByText('Rule-based insights')).toBeInTheDocument()
    // Default strategic view excludes operational unread-reply alerts
    expect(within(insightsCard).queryByText(/Paused campaign has unread replies/i)).not.toBeInTheDocument()

    // Toggle Include alerts to access all original findings
    const includeAlertsBtn = within(insightsCard).getByRole('button', { name: /Include alerts/i })
    fireEvent.click(includeAlertsBtn)
    expect(includeAlertsBtn).toHaveAttribute('aria-pressed', 'true')
    expect(within(insightsCard).getByText(/Strategic only/i)).toBeInTheDocument()

    const evidenceBtn = within(insightsCard).getAllByRole('button', { name: /Show evidence/i })[0]
    fireEvent.click(evidenceBtn)
    expect(evidenceBtn).toHaveAttribute('aria-expanded', 'true')

    const showMoreBtn = within(insightsCard).queryByRole('button', { name: /Show more/i })
    if (showMoreBtn) {
      fireEvent.click(showMoreBtn)
      expect(within(insightsCard).getByRole('button', { name: /Show less/i })).toBeInTheDocument()
    }
  })

  it('shows 3 highest-priority alerts by default and expands/collapses the full queue', () => {
    render(<DashboardView />)

    const attentionCard = document.getElementById('needs-attention')!
    expect(within(attentionCard).getByText('9 unreviewed')).toBeInTheDocument()
    expect(within(attentionCard).getByText('2 high priority')).toBeInTheDocument()

    const list = within(attentionCard).getByRole('list', { name: 'Needs attention alerts' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)

    // Expand all 9 alerts
    const expandBtn = within(attentionCard).getByRole('button', { name: /Show all 9 alerts/i })
    fireEvent.click(expandBtn)
    expect(within(list).getAllByRole('listitem')).toHaveLength(9)

    // Collapse back to 3 alerts
    fireEvent.click(within(attentionCard).getByRole('button', { name: 'Show fewer alerts' }))
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
  })

  it('supports marking alerts reviewed, undo, reset, and period-isolated review state without altering KPIs', () => {
    render(<DashboardView />)

    const kpiSection = screen.getByRole('region', { name: 'Key performance indicators' })
    expect(within(kpiSection).getByText('2,750')).toBeInTheDocument()

    const attentionCard = document.getElementById('needs-attention')!
    expect(within(attentionCard).getByText('9 unreviewed')).toBeInTheDocument()

    // Mark first (high-priority) alert reviewed -> updates unreviewed & high-priority counts
    const list = within(attentionCard).getByRole('list', { name: 'Needs attention alerts' })
    const initialFirstTitle = within(list).getAllByRole('listitem')[0].textContent
    const markBtns = within(attentionCard).getAllByRole('button', { name: /Mark .* as reviewed/i })
    fireEvent.click(markBtns[0])
    expect(within(attentionCard).getByText('8 unreviewed')).toBeInTheDocument()
    expect(within(attentionCard).getByText('1 high priority')).toBeInTheDocument()
    // Next highest-priority alert enters the compact 3-item queue
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    expect(within(list).getAllByRole('listitem')[0].textContent).not.toBe(initialFirstTitle)

    // KPIs remain unchanged
    expect(within(kpiSection).getByText('2,750')).toBeInTheDocument()

    // Switch to 90d -> review state is isolated
    const rangeGroup = screen.getByRole('group', { name: 'Global date range' })
    fireEvent.click(within(rangeGroup).getByRole('button', { name: 'Last 90 days' }))
    expect(within(attentionCard).queryByRole('button', { name: /Reset reviewed/i })).not.toBeInTheDocument()

    // Switch back to 30d -> review state preserved
    fireEvent.click(within(rangeGroup).getByRole('button', { name: 'Last 30 days' }))
    expect(within(attentionCard).getByText('8 unreviewed')).toBeInTheDocument()

    // Show reviewed & Undo
    fireEvent.click(within(attentionCard).getByRole('button', { name: /Show reviewed/i }))
    fireEvent.click(within(attentionCard).getByRole('button', { name: /Undo review/i }))
    expect(within(attentionCard).getByText('9 unreviewed')).toBeInTheDocument()

    // Mark again & Reset
    fireEvent.click(within(attentionCard).getAllByRole('button', { name: /Mark .* as reviewed/i })[0])
    fireEvent.click(within(attentionCard).getByRole('button', { name: /Reset reviewed/i }))
    expect(within(attentionCard).getByText('9 unreviewed')).toBeInTheDocument()
  })

  it('renders empty states cleanly for an empty campaign dataset', () => {
    render(<DashboardView campaigns={[]} />)

    expect(
      screen.getByText(/No deterministic insights triggered for the selected period/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/No attention alerts triggered for the selected period/i),
    ).toBeInTheDocument()
  })
})
