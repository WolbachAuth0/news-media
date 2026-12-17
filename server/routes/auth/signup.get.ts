// Not part of the @auth0/auth0-nuxt SDK's own route set — hand-rolled so the
// "sign up" link can send screen_hint=signup, which the SDK's own /auth/login
// route doesn't support. Mirrors /auth/login's returnTo handling, but
// toSafeRedirect isn't exported from @auth0/auth0-nuxt, so this sanitizes
// returnTo itself: must start with "/", must not start with "//" (protocol-
// relative bypass).
function sanitizeReturnTo(returnTo: unknown, fallback: string): string {
  if (typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//')) {
    return returnTo
  }

  return fallback
}

export default defineEventHandler(async (event) => {
  const auth0Client = useAuth0(event)
  const query = getQuery(event)
  const returnTo = sanitizeReturnTo(query.returnTo, '/')

  const authorizationUrl = await auth0Client.startInteractiveLogin({
    appState: { returnTo },
    authorizationParams: { screen_hint: 'signup' }
  })

  return sendRedirect(event, authorizationUrl.href)
})
