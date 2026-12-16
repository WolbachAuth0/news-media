import { z } from 'zod'

const querySchema = z.object({
  category: z.string().optional()
})

// Public, metadata+teaser only — never selects `body`.
export default defineEventHandler(async (event) => {
  const { category } = await getValidatedQuery(event, query => querySchema.parse(query))
  const supabase = useSupabase()

  let categoryId: string | undefined

  if (category) {
    const { data: categoryRow, error: categoryError } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', category)
      .maybeSingle()

    if (categoryError) {
      throw createError({ statusCode: 500, statusMessage: 'Failed to load category' })
    }

    if (!categoryRow) {
      return []
    }

    categoryId = categoryRow.id
  }

  let articlesQuery = supabase
    .from('articles')
    .select('id, slug, title, teaser, published_at, category:categories(slug, name)')
    .order('published_at', { ascending: false })

  if (categoryId) {
    articlesQuery = articlesQuery.eq('category_id', categoryId)
  }

  const { data, error } = await articlesQuery

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load articles' })
  }

  return data
})
