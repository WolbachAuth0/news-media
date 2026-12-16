// Public, metadata+teaser only — never selects `body`. The gated body is
// only ever returned by POST /api/articles/[slug]/read (Phase 6).
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug' })
  }

  const { data, error } = await useSupabase()
    .from('articles')
    .select('id, slug, title, teaser, published_at, category:categories(slug, name)')
    .eq('slug', slug)
    .maybeSingle()

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load article' })
  }

  if (!data) {
    throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  }

  return data
})
