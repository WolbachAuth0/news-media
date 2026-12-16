// requireUser-gated. Deleting a bookmark that doesn't exist is a no-op — DELETE is idempotent.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const articleId = getRouterParam(event, 'articleId')

  if (!articleId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing articleId' })
  }

  const { error } = await useSupabase()
    .from('bookmarks')
    .delete()
    .eq('user_sub', user.sub)
    .eq('article_id', articleId)

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to remove bookmark' })
  }

  setResponseStatus(event, 204)
  return null
})
