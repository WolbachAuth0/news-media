export default defineEventHandler(async (event) => {
  const auth0 = useAuth0(event)
  const session = await auth0.getSession()

  if (!session) {
    throw createError({ statusCode: 401, statusMessage: 'Not logged in' })
  }

  const { accessToken } = await auth0.getAccessToken()

  return { accessToken, idToken: session.idToken }
})
