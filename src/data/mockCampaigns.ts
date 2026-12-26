import {
  DATASET_HISTORY_DAYS,
  DATASET_REFERENCE_DATE,
  MOCK_DATA_SEED,
} from '@/lib/analytics/constants'
import { enumerateUtcDates, shiftUtcDate } from '@/lib/analytics/dateRange'
import type { Campaign, CampaignStatus, DailyCampaignActivity } from '@/lib/analytics/types'

/**
 * Deterministic seeded PRNG (Mulberry32).
 * Guarantees identical simulated data across runs, environments, and renders.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface CampaignScenarioSpec {
  id: string
  name: string
  targetPersona: string
  status: CampaignStatus
  startOffsetDaysAgo: number
  dailyCap: number
  baseInvites: number
  earlyAcceptProb: number
  recentAcceptProb: number
  earlyPostAcceptReplyProb: number
  recentPostAcceptReplyProb: number
  meetingProb: number
  initialPending: number
  baseUnread: number
  /** Optional day indices (from D_max backwards) with zero/paused activity or omitted records. */
  pausedLastDays?: number
  omitDaysModulo?: number
}

const CAMPAIGN_SPECS: readonly CampaignScenarioSpec[] = [
  {
    id: 'saas-founders-outreach',
    name: 'SaaS Founders Outreach',
    targetPersona: 'B2B SaaS Founders (Seed–Series A)',
    status: 'active',
    startOffsetDaysAgo: 179,
    dailyCap: 40,
    baseInvites: 30,
    earlyAcceptProb: 0.41,
    recentAcceptProb: 0.44,
    earlyPostAcceptReplyProb: 0.25,
    recentPostAcceptReplyProb: 0.27,
    meetingProb: 0.26,
    initialPending: 68,
    baseUnread: 6,
  },
  {
    id: 'b2b-sales-leaders',
    name: 'B2B Sales Leaders',
    targetPersona: 'VP Sales & Head of Revenue',
    status: 'active',
    startOffsetDaysAgo: 179,
    dailyCap: 35,
    baseInvites: 26,
    earlyAcceptProb: 0.27,
    recentAcceptProb: 0.39,
    earlyPostAcceptReplyProb: 0.16,
    recentPostAcceptReplyProb: 0.25,
    meetingProb: 0.22,
    initialPending: 92,
    baseUnread: 3,
  },
  {
    id: 'recruiter-outreach',
    name: 'Recruiter Outreach',
    targetPersona: 'Staff & Senior Full-Stack Engineers',
    status: 'active',
    startOffsetDaysAgo: 179,
    dailyCap: 35,
    baseInvites: 28,
    earlyAcceptProb: 0.36,
    recentAcceptProb: 0.33,
    earlyPostAcceptReplyProb: 0.28,
    recentPostAcceptReplyProb: 0.13,
    meetingProb: 0.2,
    initialPending: 164,
    baseUnread: 4,
  },
  {
    id: 'agency-partnerships',
    name: 'Agency Partnerships',
    targetPersona: 'Outbound & Growth Agency Owners',
    status: 'active',
    startOffsetDaysAgo: 179,
    dailyCap: 30,
    baseInvites: 24,
    earlyAcceptProb: 0.36,
    recentAcceptProb: 0.37,
    earlyPostAcceptReplyProb: 0.11,
    recentPostAcceptReplyProb: 0.1,
    meetingProb: 0.18,
    initialPending: 178,
    baseUnread: 2,
  },
  {
    id: 'enterprise-decision-makers',
    name: 'Enterprise Decision Makers',
    targetPersona: 'CIOs & VP Engineering (500+ emp)',
    status: 'completed',
    startOffsetDaysAgo: 110,
    dailyCap: 15,
    baseInvites: 7,
    earlyAcceptProb: 0.26,
    recentAcceptProb: 0.24,
    earlyPostAcceptReplyProb: 0.22,
    recentPostAcceptReplyProb: 0.21,
    meetingProb: 0.25,
    initialPending: 34,
    baseUnread: 1,
    pausedLastDays: 18,
  },
  {
    id: 'startup-networking',
    name: 'Startup Networking',
    targetPersona: 'Technical Co-Founders & Angel Operators',
    status: 'paused',
    startOffsetDaysAgo: 179,
    dailyCap: 25,
    baseInvites: 18,
    earlyAcceptProb: 0.34,
    recentAcceptProb: 0.29,
    earlyPostAcceptReplyProb: 0.2,
    recentPostAcceptReplyProb: 0.17,
    meetingProb: 0.16,
    initialPending: 52,
    baseUnread: 7,
    pausedLastDays: 22,
    omitDaysModulo: 19,
  },
] as const

function binomialSample(trials: number, probability: number, rng: () => number): number {
  let successes = 0
  for (let i = 0; i < trials; i += 1) {
    if (rng() < probability) {
      successes += 1
    }
  }
  return successes
}

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)))
}

function generateCampaignRecords(
  spec: CampaignScenarioSpec,
  allDates: readonly string[],
  rng: () => number,
): readonly DailyCampaignActivity[] {
  const startDate = shiftUtcDate(DATASET_REFERENCE_DATE, -spec.startOffsetDaysAgo)
  const records: DailyCampaignActivity[] = []

  let pendingQueue = spec.initialPending
  let unreadQueue = spec.baseUnread

  for (let idx = 0; idx < allDates.length; idx += 1) {
    const date = allDates[idx]
    if (date < startDate) {
      continue
    }

    const daysFromEnd = allDates.length - 1 - idx
    // Distinguish missing observations (omitted records) from genuine zero-activity days
    if (spec.omitDaysModulo && idx % spec.omitDaysModulo === 5 && daysFromEnd > 0) {
      continue
    }

    // Transition over daysFromEnd 20..38 so Current 30d (0..29) vs Previous 30d (30..59) clearly differ
    const recentWeight = daysFromEnd < 20 ? 1 : daysFromEnd < 38 ? (38 - daysFromEnd) / 18 : 0
    const acceptProb =
      spec.earlyAcceptProb * (1 - recentWeight) + spec.recentAcceptProb * recentWeight
    const postAcceptReplyProb =
      spec.earlyPostAcceptReplyProb * (1 - recentWeight) +
      spec.recentPostAcceptReplyProb * recentWeight

    const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const isPausedWindow =
      spec.pausedLastDays !== undefined && daysFromEnd < spec.pausedLastDays

    let invitationsSent = 0
    if (!isPausedWindow) {
      const weekendFactor = isWeekend ? 0.25 : 1
      const jitter = 0.78 + rng() * 0.44
      invitationsSent = clampInt(
        spec.baseInvites * weekendFactor * jitter,
        0,
        spec.dailyCap,
      )
    }

    // Simplified same-period funnel invariant:
    // meetingsBooked <= repliedProspects <= acceptedInvitations <= invitationsSent
    const acceptedInvitations = binomialSample(invitationsSent, acceptProb, rng)
    const repliedProspects = binomialSample(acceptedInvitations, postAcceptReplyProb, rng)
    const meetingsBooked = binomialSample(repliedProspects, spec.meetingProb, rng)

    // Plausible snapshot evolution (point-in-time queue counts, never summed across days)
    const pendingDelta = Math.round((invitationsSent - acceptedInvitations) * 0.15) - (isPausedWindow ? 1 : 0)
    pendingQueue = clampInt(
      pendingQueue + pendingDelta + (rng() > 0.65 ? 1 : -1),
      Math.max(0, spec.initialPending - 25),
      spec.initialPending + 35,
    )

    const unreadDelta = repliedProspects > 0 ? 1 : rng() > 0.72 ? -1 : 0
    unreadQueue = clampInt(
      unreadQueue + unreadDelta,
      spec.status === 'paused' ? 5 : 0,
      spec.baseUnread + 6,
    )

    records.push({
      date,
      flow: {
        invitationsSent,
        acceptedInvitations,
        repliedProspects,
        meetingsBooked,
      },
      snapshots: {
        pendingInvitations: pendingQueue,
        unreadReplies: unreadQueue,
      },
    })
  }

  return records
}

/**
 * Generates the deterministic 180-day simulated campaign dataset.
 * Pure given a seed and reference date; never depends on runtime clock or Math.random().
 */
export function generateMockCampaigns(): readonly Campaign[] {
  const rng = createSeededRng(MOCK_DATA_SEED)
  const earliestDate = shiftUtcDate(DATASET_REFERENCE_DATE, -(DATASET_HISTORY_DAYS - 1))
  const allDates = enumerateUtcDates({
    startDate: earliestDate,
    endDate: DATASET_REFERENCE_DATE,
    days: DATASET_HISTORY_DAYS,
  })

  return CAMPAIGN_SPECS.map((spec) => ({
    id: spec.id,
    name: spec.name,
    targetPersona: spec.targetPersona,
    status: spec.status,
    startDate: shiftUtcDate(DATASET_REFERENCE_DATE, -spec.startOffsetDaysAgo),
    dailyCap: spec.dailyCap,
    dailyRecords: generateCampaignRecords(spec, allDates, rng),
  }))
}

/** Module-level deterministic simulated dataset (generated once, never during React render). */
export const MOCK_CAMPAIGNS: readonly Campaign[] = generateMockCampaigns()
