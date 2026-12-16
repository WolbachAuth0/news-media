// Public — viewing comments requires no account, per the PRD. Only
// posting/deleting (comments.post.ts, /api/comments/[id].delete.ts) are
// requireUser-gated.
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug' })
  }

  const { data: article, error: articleError } = await useSupabase()
    .from('articles')
    .select('id')
    .eq('slug', slug)
    .maybeSingle()

  if (articleError) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load article' })
  }

  if (!article) {
    throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  }

  const { data, error } = await useSupabase()
    .from('comments')
    .select('id, article_id, user_sub, author_name, body, created_at')
    .eq('article_id', article.id)
    .order('created_at', { ascending: true })

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load comments' })
  }

  return data satisfies ArticleComment[]
})
