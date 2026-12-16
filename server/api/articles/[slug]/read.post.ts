// requireSession-gated — accepts both real users and Anonymous Sessions
// guests. The one metered action: fires client-side only (minting a guest
// session requires a genuine browser-originated request), never during SSR.
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug' })
  }

  const session = await requireSession(event)

  const { data: article, error } = await useSupabase()
    .from('articles')
    .select('id, slug, title, teaser, body, published_at, category:categories(slug, name)')
    .eq('slug', slug)
    .maybeSingle()

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load article' })
  }

  if (!article) {
    throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  }

  const result = await checkAndRecordRead(session, article.id)

  if (!result.allowed) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Read limit reached',
      data: { code: 'READ_LIMIT_REACHED', tier: result.tier } satisfies ReadLimitReachedData
    })
  }

  return article satisfies ArticleDetail
})
