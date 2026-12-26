import { aggregateCampaignFlow, sumFlowTotals } from './aggregation'
import { compareFlowTotals, compareMetricRates } from './comparisons'
import { DATASET_REFERENCE_DATE } from './constants'
import { getDateWindows } from './dateRange'
import { buildConversionFunnel } from './funnel'
import { computeMetricRates } from './rates'
import { aggregatePortfolioSnapshots, getCampaignSnapshots } from './snapshots'
import { buildPortfolioTimeSeries } from './timeSeries'
import type {
  Campaign,
  CampaignAnalyticsSummary,
  DashboardAnalytics,
  DateRangeDays,
  UtcDateString,
} from './types'

/**
 * Single public analytics entry point for the dashboard.
 * Pure function: produces all portfolio, campaign, funnel, time-series, and snapshot
 * view models from a consistent source of truth.
 */
export function getDashboardAnalytics(
  campaigns: readonly Campaign[],
  dateRange: DateRangeDays,
  referenceDate: UtcDateString = DATASET_REFERENCE_DATE,
): DashboardAnalytics {
  const windows = getDateWindows(referenceDate, dateRange)

  const campaignSummaries: CampaignAnalyticsSummary[] = campaigns.map((campaign) => {
    const currentTotals = aggregateCampaignFlow(campaign.dailyRecords, windows.current)
    const previousTotals = aggregateCampaignFlow(campaign.dailyRecords, windows.previous)

    const currentRates = computeMetricRates(currentTotals)
    const previousRates = computeMetricRates(previousTotals)

    return {
      id: campaign.id,
      name: campaign.name,
      targetPersona: campaign.targetPersona,
      status: campaign.status,
      startDate: campaign.startDate,
      dailyCap: campaign.dailyCap,
      currentTotals,
      previousTotals,
      currentRates,
      previousRates,
      countComparisons: compareFlowTotals(currentTotals, previousTotals),
      rateComparisons: compareMetricRates(currentRates, previousRates),
      snapshots: getCampaignSnapshots(campaign.dailyRecords, windows.current.endDate),
      previousSnapshots: getCampaignSnapshots(campaign.dailyRecords, windows.previous.endDate),
    }
  })

  const portfolioCurrentTotals = sumFlowTotals(campaignSummaries.map((c) => c.currentTotals))
  const portfolioPreviousTotals = sumFlowTotals(campaignSummaries.map((c) => c.previousTotals))

  const portfolioCurrentRates = computeMetricRates(portfolioCurrentTotals)
  const portfolioPreviousRates = computeMetricRates(portfolioPreviousTotals)

  return {
    windows,
    portfolio: {
      currentTotals: portfolioCurrentTotals,
      previousTotals: portfolioPreviousTotals,
      currentRates: portfolioCurrentRates,
      previousRates: portfolioPreviousRates,
      countComparisons: compareFlowTotals(portfolioCurrentTotals, portfolioPreviousTotals),
      rateComparisons: compareMetricRates(portfolioCurrentRates, portfolioPreviousRates),
      snapshots: aggregatePortfolioSnapshots(campaigns, windows.current.endDate),
      previousSnapshots: aggregatePortfolioSnapshots(campaigns, windows.previous.endDate),
    },
    funnel: buildConversionFunnel(portfolioCurrentTotals),
    timeSeries: buildPortfolioTimeSeries(campaigns, windows.current),
    campaigns: campaignSummaries,
  }
}

