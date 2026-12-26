import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { CampaignDetailDrawer } from '@/components/campaigns/CampaignDetailDrawer'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { MOCK_CAMPAIGNS } from '@/data/mockCampaigns'
import { buildCampaignTimeSeries, buildConversionFunnel, getDashboardAnalytics } from '@/lib/analytics'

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

afterEach(() => {
  document.body.style.overflow = ''
  vi.restoreAllMocks()
})

function ThrowingDrawer(): never {
  throw new Error('Simulated drawer chunk failure')
}

describe('QA-001 & QA-002 Drawer Reliability Regression', () => {
  it('QA-001: ErrorBoundary displays accessible fallback and invokes onReset to dismiss failed drawer', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onReset = vi.fn()

    render(
      <ErrorBoundary
        onReset={onReset}
        fallbackTitle="Unable to load campaign details"
        fallbackMessage="The campaign detail view failed to load."
        fallbackActionLabel="Close drawer"
      >
        <ThrowingDrawer />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Unable to load campaign details')).toBeInTheDocument()
    expect(screen.getByText('The campaign detail view failed to load.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close drawer' }))
    expect(onReset).toHaveBeenCalledTimes(1)

    consoleSpy.mockRestore()
  })

  it('QA-002: CampaignDetailDrawer resets internal scroll offset when switching campaigns and restores body scroll on unmount', () => {
    const dash = getDashboardAnalytics(MOCK_CAMPAIGNS, 30)
    const campA = dash.campaigns[0]
    const campB = dash.campaigns[1]
    const rawA = MOCK_CAMPAIGNS.find((c) => c.id === campA.id)!
    const rawB = MOCK_CAMPAIGNS.find((c) => c.id === campB.id)!
    const returnFocusRef = { current: null }

    const { rerender, unmount } = render(
      <CampaignDetailDrawer
        open
        campaign={campA}
        dateRange={30}
        interval={dash.windows.current}
        timeSeries={buildCampaignTimeSeries(rawA, dash.windows.current)}
        funnel={buildConversionFunnel(campA.currentTotals)}
        insights={[]}
        onClose={vi.fn()}
        returnFocusRef={returnFocusRef}
      />,
    )

    expect(document.body.style.overflow).toBe('hidden')
    const scrollContainer = document.querySelector('.overflow-y-auto') as HTMLElement
    expect(scrollContainer).toBeTruthy()
    scrollContainer.scrollTop = 320
    expect(scrollContainer.scrollTop).toBe(320)

    rerender(
      <CampaignDetailDrawer
        open
        campaign={campB}
        dateRange={30}
        interval={dash.windows.current}
        timeSeries={buildCampaignTimeSeries(rawB, dash.windows.current)}
        funnel={buildConversionFunnel(campB.currentTotals)}
        insights={[]}
        onClose={vi.fn()}
        returnFocusRef={returnFocusRef}
      />,
    )

    expect(scrollContainer.scrollTop).toBe(0)

    unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
