import { FUNNEL_STAGE_DEFINITIONS } from './constants'
import { safeDivide } from './rates'
import type { FlowTotals, FunnelStage } from './types'

/**
 * Builds the ordered 4-stage conversion funnel from aggregated flow totals.
 * Uses the exact same counts as KPI metrics.
 */
export function buildConversionFunnel(totals: FlowTotals): readonly FunnelStage[] {
  const initialCount = totals.invitationsSent

  return FUNNEL_STAGE_DEFINITIONS.map((def, index) => {
    const count = totals[def.key]
    const prevCount = index === 0 ? count : totals[FUNNEL_STAGE_DEFINITIONS[index - 1].key]

    const conversionFromPrevious =
      index === 0 ? (count > 0 ? 1 : null) : safeDivide(count, prevCount)

    const dropOffCount = index === 0 ? 0 : Math.max(0, prevCount - count)
    const dropOffRate = index === 0 ? (count > 0 ? 0 : null) : safeDivide(dropOffCount, prevCount)
    const overallConversion = safeDivide(count, initialCount)

    return {
      key: def.key,
      label: def.label,
      count,
      conversionFromPrevious,
      dropOffCount,
      dropOffRate,
      overallConversion,
    }
  })
}

