import { z } from 'zod'

const bodySchema = z.object({
  articleId: z.string().uuid()
})

// requireUser-gated — bookmarks never exist under an anonymous sub. Upsert
// is idempotent: bookmarking an already-bookmarked article is a no-op.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { articleId } = await readValidatedBody(event, body => bodySchema.parse(body))

  const { error } = await useSupabase()
    .from('bookmarks')
    .upsert({ user_sub: user.sub, article_id: articleId }, { onConflict: 'user_sub,article_id', ignoreDuplicates: true })

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to create bookmark' })
  }

  setResponseStatus(event, 201)
  return { ok: true }
})
