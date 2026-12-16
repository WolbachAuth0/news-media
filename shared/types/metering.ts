export type ReadTier = 'anonymous' | 'user'

export interface ReadingStatus {
  limit: number
  count: number
  remaining: number
  subscribed: boolean
}

export interface ReadLimitReachedData {
  code: 'READ_LIMIT_REACHED'
  tier: ReadTier
}
