export default defineEventHandler(async (event) => {
  const claims = await requireUser(event)

  return { sub: claims.sub }
})
