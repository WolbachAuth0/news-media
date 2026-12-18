// requireSession-gated — accepts both real users and Anonymous Sessions
// guests. Matches owner_sub against the current sub and every id in the
// guest_user_ids claim, so history is correct immediately after login and
// spans every past guest session, not just the most recently reassigned one.
export default defineEventHandler(async (event) => {
  const session = await requireSession(event)
  const owners = [session.sub, ...getGuestUserIds(session)]

  const { data, error } = await useSupabase()
    .from('article_reads')
    .select('read_at, article:articles(id, slug, title, teaser, published_at, category:categories(slug, name))')
    .in('owner_sub', owners)
    .order('read_at', { ascending: false })

  if (error) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to load history' })
  }

  return data
    .filter(row => row.article !== null)
    .map(row => ({ ...row.article!, read_at: row.read_at })) satisfies ReadArticle[]
})
