// requireUser-gated — bookmarks never exist under an anonymous sub.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const { data, error } = await useSupabase()
    .from('bookmarks')
    .select('created_at, article:articles(id, slug, title, teaser, published_at, category:categories(slug, name))')
    .eq('user_sub', user.sub)
    .order('created_at', { ascending: false })

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load bookmarks' })
  }

  return data
    .filter(row => row.article !== null)
    .map(row => ({ ...row.article!, bookmarked_at: row.created_at })) satisfies BookmarkedArticle[]
})
