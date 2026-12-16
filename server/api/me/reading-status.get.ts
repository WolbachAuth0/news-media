// requireSession-gated — accepts both real users and Anonymous Sessions guests.
export default defineEventHandler(async (event) => {
  const session = await requireSession(event)

  return await getReadingStatus(session)
})
