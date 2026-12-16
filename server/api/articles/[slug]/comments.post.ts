import { z } from 'zod'

const bodySchema = z.object({
  authorName: z.string().trim().min(1).max(80),
  body: z.string().trim().min(1).max(2000)
})

// requireUser-gated — only real accounts may post. author_name is a
// client-supplied display label (access tokens typically don't carry
// name/email); user_sub always comes from the validated bearer token, never
// from client input.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug' })
  }

  const { authorName, body } = await readValidatedBody(event, data => bodySchema.parse(data))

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
    .insert({ article_id: article.id, user_sub: user.sub, author_name: authorName, body })
    .select('id, article_id, user_sub, author_name, body, created_at')
    .single()

  if (error || !data) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to create comment' })
  }

  setResponseStatus(event, 201)
  return data satisfies ArticleComment
})
