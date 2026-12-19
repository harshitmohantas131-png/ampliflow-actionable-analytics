import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { DashboardView } from '@/App'
import type { Campaign } from '@/lib/analytics'

// Recharts ResponsiveContainer requires ResizeObserver in jsdom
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

describe('Layer 4 Dashboard Integration', () => {
  it('renders default 30-day KPIs, funnel counts, and snapshots from deterministic dataset', () => {
    render(<DashboardView />)

    expect(screen.getByText(/Last 30 days: Nov 18 to Dec 17, 2026/i)).toBeInTheDocument()

    const kpiSection = screen.getByRole('region', { name: 'Key performance indicators' })
    expect(within(kpiSection).getByText('2,750')).toBeInTheDocument()
    expect(within(kpiSection).getByText('38.1%')).toBeInTheDocument()
    expect(within(kpiSection).getByText('7.4%')).toBeInTheDocument()
    expect(within(kpiSection).getByText('48')).toBeInTheDocument()
    expect(within(kpiSection).getByText('-9.4%')).toBeInTheDocument()

    const funnelList = screen.getByRole('list', { name: 'Four-stage conversion funnel' })
    expect(within(funnelList).getByText('1,048')).toBeInTheDocument()
    expect(within(funnelList).getByText('203')).toBeInTheDocument()
    expect(within(funnelList).getByText('38.1% from previous stage')).toBeInTheDocument()

    expect(screen.getByText('737')).toBeInTheDocument()
    expect(screen.getByText('46')).toBeInTheDocument()
    expect(screen.getByText('As of Dec 17, 2026')).toBeInTheDocument()
  })

  it('updates KPIs, interval label, and keeps latest snapshots when switching to 7d and 90d', () => {
    render(<DashboardView />)

    const rangeGroup = screen.getByRole('group', { name: 'Global date range' })

    // Switch to 7d
    fireEvent.click(within(rangeGroup).getByRole('button', { name: 'Last 7 days' }))
    expect(screen.getByText(/Last 7 days: Dec 11 to Dec 17, 2026/i)).toBeInTheDocument()

    const kpiSection = screen.getByRole('region', { name: 'Key performance indicators' })
    expect(within(kpiSection).getByText('594')).toBeInTheDocument()
    expect(within(kpiSection).getByText('40.1%')).toBeInTheDocument()
    expect(within(kpiSection).getByText('8.2%')).toBeInTheDocument()
    expect(within(kpiSection).getByText('11')).toBeInTheDocument()
    expect(within(kpiSection).getByText('+83.3%')).toBeInTheDocument()

    // Switch to 90d
    fireEvent.click(within(rangeGroup).getByRole('button', { name: 'Last 90 days' }))
    expect(screen.getByText(/Last 90 days: Sep 19 to Dec 17, 2026/i)).toBeInTheDocument()
    expect(within(kpiSection).getByText('8,917')).toBeInTheDocument()
    expect(within(kpiSection).getByText('35.3%')).toBeInTheDocument()
    expect(within(kpiSection).getByText('7.9%')).toBeInTheDocument()
    expect(within(kpiSection).getByText('160')).toBeInTheDocument()
    expect(within(kpiSection).getByText('+8.1%')).toBeInTheDocument()

    // Point-in-time snapshots remain anchored to D_max
    expect(screen.getByText('737')).toBeInTheDocument()
    expect(screen.getByText('46')).toBeInTheDocument()
  })

  it('toggles chart series and expands accessible daily data table', () => {
    render(<DashboardView />)

    const toggleGroup = screen.getByRole('group', { name: 'Toggle chart series' })
    const invitesBtn = within(toggleGroup).getByRole('button', { name: 'Invitations sent' })
    expect(invitesBtn).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(invitesBtn)
    expect(invitesBtn).toHaveAttribute('aria-pressed', 'false')

    const tableBtn = screen.getByRole('button', { name: /Data table/i })
    expect(tableBtn).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(tableBtn)

    expect(tableBtn).toHaveAttribute('aria-expanded', 'true')
    const dataTableWrapper = document.getElementById('outreach-chart-data-table')!
    expect(within(dataTableWrapper).getByRole('table')).toBeInTheDocument()
    expect(within(dataTableWrapper).getByText('2026-12-17')).toBeInTheDocument()
  })

  it('renders empty dataset state safely with Unavailable rates and No activity comparisons', () => {
    render(<DashboardView campaigns={[]} />)

    const kpiSection = screen.getByRole('region', { name: 'Key performance indicators' })
    expect(within(kpiSection).getAllByText('—')).toHaveLength(2)
    expect(within(kpiSection).getAllByText('No activity')).toHaveLength(2)
    expect(within(kpiSection).getAllByText('Unavailable')).toHaveLength(2)
    expect(screen.getByText(/No outreach activity recorded/i)).toBeInTheDocument()
    expect(screen.getByText(/No funnel activity recorded/i)).toBeInTheDocument()
  })

  it('renders partial snapshot coverage and New baseline comparison state from fixture', () => {
    const fixture: Campaign[] = [
      {
        id: 'c1',
        name: 'Fixture 1',
        targetPersona: 'Founders',
        status: 'active',
        startDate: '2026-12-01',
        dailyCap: 20,
        dailyRecords: [
          {
            date: '2026-12-15',
            flow: { invitationsSent: 20, acceptedInvitations: 10, repliedProspects: 5, meetingsBooked: 2 },
            snapshots: { pendingInvitations: 12, unreadReplies: 0 },
          },
        ],
      },
      {
        id: 'c2',
        name: 'Fixture 2',
        targetPersona: 'Sales',
        status: 'paused',
        startDate: '2026-12-01',
        dailyCap: 20,
        dailyRecords: [],
      },
    ]

    render(<DashboardView campaigns={fixture} />)

    const kpiSection = screen.getByRole('region', { name: 'Key performance indicators' })
    expect(within(kpiSection).getAllByText('New')).toHaveLength(2)
    expect(screen.getAllByText('Partial (1/2 campaigns)')).toHaveLength(2)
  })
})

