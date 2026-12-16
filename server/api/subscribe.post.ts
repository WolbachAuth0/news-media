// requireUser-gated — mocked subscribe, no real payment. Idempotent upsert;
// calling it again while already subscribed just refreshes the timestamps.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const now = new Date().toISOString()

  const { error } = await useSupabase()
    .from('user_subscriptions')
    .upsert({ sub: user.sub, is_subscribed: true, subscribed_at: now, updated_at: now }, { onConflict: 'sub' })

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to subscribe' })
  }

  setResponseStatus(event, 201)
  return { subscribed: true }
})
