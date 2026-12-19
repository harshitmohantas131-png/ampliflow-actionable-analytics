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

describe('Layer 5 SmartInsights & NeedsAttention Integration', () => {
  it('renders rule-based Smart Insights with expandable evidence and Show more/less', () => {
    render(<DashboardView />)

    const insightsCard = document.getElementById('smart-insights')!
    expect(within(insightsCard).getByText('Rule-based insights')).toBeInTheDocument()

    const evidenceBtn = within(insightsCard).getAllByRole('button', { name: /Show evidence/i })[0]
    fireEvent.click(evidenceBtn)
    expect(evidenceBtn).toHaveAttribute('aria-expanded', 'true')

    const showMoreBtn = within(insightsCard).queryByRole('button', { name: /Show more/i })
    if (showMoreBtn) {
      fireEvent.click(showMoreBtn)
      expect(within(insightsCard).getByRole('button', { name: /Show less/i })).toBeInTheDocument()
    }
  })

  it('supports marking alerts reviewed, undo, reset, and period-isolated review state without altering KPIs', () => {
    render(<DashboardView />)

    const kpiSection = screen.getByRole('region', { name: 'Key performance indicators' })
    expect(within(kpiSection).getByText('2,750')).toBeInTheDocument()

    const attentionCard = document.getElementById('needs-attention')!
    const initialBadgeText = within(attentionCard).getByText(/unreviewed/i).textContent!
    const initialCount = Number(initialBadgeText.split(' ')[0])
    expect(initialCount).toBeGreaterThan(0)

    // Mark first alert reviewed
    const markBtns = within(attentionCard).getAllByRole('button', { name: /Mark .* as reviewed/i })
    fireEvent.click(markBtns[0])
    expect(within(attentionCard).getByText(`${initialCount - 1} unreviewed`)).toBeInTheDocument()

    // KPIs remain unchanged
    expect(within(kpiSection).getByText('2,750')).toBeInTheDocument()

    // Switch to 90d -> review state is isolated
    const rangeGroup = screen.getByRole('group', { name: 'Global date range' })
    fireEvent.click(within(rangeGroup).getByRole('button', { name: 'Last 90 days' }))
    expect(within(attentionCard).queryByRole('button', { name: /Reset reviewed/i })).not.toBeInTheDocument()

    // Switch back to 30d -> review state preserved
    fireEvent.click(within(rangeGroup).getByRole('button', { name: 'Last 30 days' }))
    expect(within(attentionCard).getByText(`${initialCount - 1} unreviewed`)).toBeInTheDocument()

    // Show reviewed & Undo
    fireEvent.click(within(attentionCard).getByRole('button', { name: /Show reviewed/i }))
    fireEvent.click(within(attentionCard).getByRole('button', { name: /Undo review/i }))
    expect(within(attentionCard).getByText(`${initialCount} unreviewed`)).toBeInTheDocument()

    // Mark again & Reset
    fireEvent.click(within(attentionCard).getAllByRole('button', { name: /Mark .* as reviewed/i })[0])
    fireEvent.click(within(attentionCard).getByRole('button', { name: /Reset reviewed/i }))
    expect(within(attentionCard).getByText(`${initialCount} unreviewed`)).toBeInTheDocument()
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
