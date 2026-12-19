import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { DashboardView } from '@/App'
import { downloadCsvFile } from '@/lib/analytics/csvExport'

vi.mock('@/lib/analytics/csvExport', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/analytics/csvExport')>()
  return {
    ...actual,
    downloadCsvFile: vi.fn(),
  }
})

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

describe('Layer 6 Campaign Comparison, Detail Drawer & CSV Workflows', () => {
  it('filters table by search and status without affecting global KPIs, and resets cleanly', () => {
    render(<DashboardView />)

    const kpiSection = screen.getByRole('region', { name: 'Key performance indicators' })
    expect(within(kpiSection).getByText('2,750')).toBeInTheDocument()

    const campaignsCard = document.getElementById('campaigns')!
    expect(within(campaignsCard).getByText('Showing 6 of 6 campaigns')).toBeInTheDocument()

    const searchInput = within(campaignsCard).getByRole('searchbox', { name: 'Search campaigns' })
    fireEvent.change(searchInput, { target: { value: '  Recruiter  ' } })
    expect(within(campaignsCard).getByText('Showing 1 of 6 campaigns')).toBeInTheDocument()
    // Portfolio KPI unchanged
    expect(within(kpiSection).getByText('2,750')).toBeInTheDocument()

    // Status filter composes -> Paused + Recruiter = 0 rows, CSV disabled
    fireEvent.click(within(campaignsCard).getByRole('button', { name: 'Paused' }))
    expect(within(campaignsCard).getByText('Showing 0 of 6 campaigns')).toBeInTheDocument()
    expect(within(campaignsCard).getByRole('button', { name: /Export CSV disabled/i })).toBeDisabled()

    // Reset restores all 6 rows
    fireEvent.click(within(campaignsCard).getAllByRole('button', { name: 'Reset filters' })[0])
    expect(within(campaignsCard).getByText('Showing 6 of 6 campaigns')).toBeInTheDocument()
  })

  it('opens lazy-loaded CampaignDetailDrawer from table, Smart Insights, and Needs Attention even when table is filtered', async () => {
    render(<DashboardView />)

    const campaignsCard = document.getElementById('campaigns')!
    // Filter table to Paused (only Startup Networking visible in table)
    fireEvent.click(within(campaignsCard).getByRole('button', { name: 'Paused' }))
    expect(within(campaignsCard).getByText('Showing 1 of 6 campaigns')).toBeInTheDocument()

    // Open Recruiter Outreach directly from Needs Attention alert
    const attentionCard = document.getElementById('needs-attention')!
    fireEvent.click(
      within(attentionCard).getAllByRole('button', { name: /Inspect Recruiter Outreach from alert/i })[0],
    )

    const dialog = await screen.findByRole('dialog', { name: 'Campaign details: Recruiter Outreach' })
    expect(dialog).toBeInTheDocument()
    // Appears in both the campaign KPI card and the campaign funnel baseline
    expect(within(dialog).getAllByText('648').length).toBeGreaterThanOrEqual(2)

    // Close via Escape
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // Open SaaS Founders Outreach from Smart Insights
    const insightsCard = document.getElementById('smart-insights')!
    fireEvent.click(
      within(insightsCard).getAllByRole('button', { name: /Inspect SaaS Founders Outreach/i })[0],
    )
    expect(
      await screen.findByRole('dialog', { name: 'Campaign details: SaaS Founders Outreach' }),
    ).toBeInTheDocument()

    // Close via Close button
    fireEvent.click(screen.getByRole('button', { name: 'Close campaign details' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('exports CSV containing only the currently filtered campaign rows', () => {
    vi.mocked(downloadCsvFile).mockClear()
    render(<DashboardView />)

    const campaignsCard = document.getElementById('campaigns')!
    fireEvent.change(within(campaignsCard).getByRole('searchbox', { name: 'Search campaigns' }), {
      target: { value: 'Recruiter' },
    })

    fireEvent.click(within(campaignsCard).getByRole('button', { name: /Export 1 campaigns to CSV/i }))
    expect(downloadCsvFile).toHaveBeenCalledTimes(1)

    const [csvContent, filename] = vi.mocked(downloadCsvFile).mock.calls[0]
    expect(filename).toBe('ampliflow-campaigns-2026-11-18_to_2026-12-17.csv')
    expect(csvContent.split('\r\n')).toHaveLength(2) // header + 1 row
    expect(csvContent).toContain('recruiter-outreach')
    expect(csvContent).not.toContain('saas-founders-outreach')
  })
})
