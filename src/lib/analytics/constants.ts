import type { DateRangeDays, UtcDateString } from './types'

/** Supported dashboard date-range presets in UTC calendar days. */
export const SUPPORTED_DATE_RANGES: readonly DateRangeDays[] = [7, 30, 90] as const

/** Fixed dataset reference date (D_max) for deterministic demo reproducibility. */
export const DATASET_REFERENCE_DATE: UtcDateString = '2026-12-17'

/** Number of consecutive UTC calendar days generated per campaign (supports 90d + 90d). */
export const DATASET_HISTORY_DAYS = 180

/** Seed used by the deterministic PRNG in mockCampaigns.ts. */
export const MOCK_DATA_SEED = 20261217

export const FUNNEL_STAGE_DEFINITIONS = [
  { key: 'invitationsSent', label: 'Invitations Sent' },
  { key: 'acceptedInvitations', label: 'Accepted Invitations' },
  { key: 'repliedProspects', label: 'Replied Prospects' },
  { key: 'meetingsBooked', label: 'Meetings Booked' },
] as const

