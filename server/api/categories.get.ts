export default defineEventHandler(async () => {
  const { data, error } = await useSupabase()
    .from('categories')
    .select('id, slug, name, sort_order')
    .order('sort_order')

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load categories' })
  }

  return data
})
