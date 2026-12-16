// Bridges the two distinct token sources behind one call: a real, logged-in
// user's token comes from the auth0-nuxt cookie session (server-side,
// via /api/auth/token); a guest's comes from a direct browser-to-Auth0-domain
// anonymous-session mint (useAnonymousSession). Callers never need to know
// which one applies.
export function useAuthToken() {
  const user = useUser()

  async function getAccessToken(): Promise<{ accessToken: string, isAnonymous: boolean }> {
    if (user.value) {
      const { accessToken } = await $fetch('/api/auth/token')
      return { accessToken, isAnonymous: false }
    }

    const accessToken = await useAnonymousSession().getAccessToken()
    return { accessToken, isAnonymous: true }
  }

  return { getAccessToken }
}
