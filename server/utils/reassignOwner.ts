// Carries a guest's article_reads over to their real account on login —
// "carryover, not reset" per the PRD's activity-preservation requirement.
// article_reads is the only table this ever needs to touch: bookmarks and
// comments both require requireUser, so they never exist under an
// anonymous sub in the first place.
//
// unique(owner_sub, article_id) means a straight UPDATE can collide if the
// real account already unlocked the same article under its own sub. Those
// rows are merged by dropping the now-redundant anon copy — the real
// account already has a row for that article, so nothing is lost — while
// every other anon row is re-pointed to the real sub.
export async function reassignAnonymousOwner(anonSub: string, realSub: string): Promise<void> {
  const supabase = useSupabase()

  const [{ data: existing }, { data: anonReads }] = await Promise.all([
    supabase.from('article_reads').select('article_id').eq('owner_sub', realSub),
    supabase.from('article_reads').select('id, article_id').eq('owner_sub', anonSub)
  ])

  if (!anonReads || anonReads.length === 0) {
    return
  }

  const alreadyUnlocked = new Set((existing ?? []).map(row => row.article_id))
  const duplicateIds = anonReads.filter(row => alreadyUnlocked.has(row.article_id)).map(row => row.id)
  const carryOverIds = anonReads.filter(row => !alreadyUnlocked.has(row.article_id)).map(row => row.id)

  if (duplicateIds.length > 0) {
    await supabase.from('article_reads').delete().in('id', duplicateIds)
  }

  if (carryOverIds.length > 0) {
    await supabase.from('article_reads').update({ owner_sub: realSub }).in('id', carryOverIds)
  }
}
