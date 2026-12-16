// requireUser-gated. Scoped to the caller's own user_sub in the delete
// filter itself — if the comment belongs to someone else (or doesn't exist
// at all), this 404s rather than 403ing, so a caller can't distinguish
// "not yours" from "doesn't exist".
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing id' })
  }

  const { data, error } = await useSupabase()
    .from('comments')
    .delete()
    .eq('id', id)
    .eq('user_sub', user.sub)
    .select('id')

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to delete comment' })
  }

  if (!data || data.length === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Comment not found' })
  }

  setResponseStatus(event, 204)
  return null
})
