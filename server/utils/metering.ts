import type { SessionClaims } from './auth'

const ANONYMOUS_LIMIT = 2
const USER_LIMIT = 5

// Passed as the RPC's p_limit for subscribed callers — "unlimited" is modeled
// as a very large number rather than a separate code path, per schema.sql.
const UNLIMITED_LIMIT = 1_000_000

async function isSubscribed(sub: string): Promise<boolean> {
  const { data } = await useSupabase()
    .from('user_subscriptions')
    .select('is_subscribed')
    .eq('sub', sub)
    .maybeSingle()

  return data?.is_subscribed ?? false
}

function limitFor(isAnonymous: boolean, subscribed: boolean): number {
  if (subscribed) {
    return UNLIMITED_LIMIT
  }

  return isAnonymous ? ANONYMOUS_LIMIT : USER_LIMIT
}

export async function getReadingStatus(session: SessionClaims): Promise<ReadingStatus> {
  const subscribed = !session.isAnonymous && await isSubscribed(session.sub)
  const limit = limitFor(session.isAnonymous, subscribed)

  const { count } = await useSupabase()
    .from('article_reads')
    .select('id', { count: 'exact', head: true })
    .eq('owner_sub', session.sub)

  const readCount = count ?? 0

  return {
    limit,
    count: readCount,
    remaining: Math.max(limit - readCount, 0),
    subscribed
  }
}

export interface ReadResult {
  allowed: boolean
  alreadyUnlocked: boolean
  tier: ReadTier
}

// The one metered action. Re-reading an already-unlocked article always
// passes for free (checked inside the RPC's own (owner_sub, article_id)
// dedupe), subscribed callers always pass (UNLIMITED_LIMIT), everyone else
// is capped at their tier's limit.
export async function checkAndRecordRead(session: SessionClaims, articleId: string): Promise<ReadResult> {
  const subscribed = !session.isAnonymous && await isSubscribed(session.sub)
  const limit = limitFor(session.isAnonymous, subscribed)
  const tier: ReadTier = session.isAnonymous ? 'anonymous' : 'user'

  const { data, error } = await useSupabase().rpc('check_and_record_read', {
    p_owner_sub: session.sub,
    p_article_id: articleId,
    p_limit: limit
  })

  const result = data?.[0]

  if (error || !result) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to record read' })
  }

  return {
    allowed: result.allowed,
    alreadyUnlocked: result.already_unlocked,
    tier
  }
}
