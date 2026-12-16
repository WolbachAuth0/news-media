interface AnonymousTokenResponse {
  session_token: string
  access_token: string
  token_type: string
  expires_in: number
}

let cachedToken: { accessToken: string, expiresAt: number } | undefined
let pendingMint: Promise<string> | undefined

// Mints directly against the Auth0 domain, from the browser — never proxied
// through our own server. The auth0_anon linking cookie that Auth0 sets on
// its own domain only exists for a later /authorize redirect if a prior
// direct browser-to-Auth0-domain call set it; proxying this through our
// server would set a cookie scoped to our app's domain instead, which the
// browser would never attach to a request to Auth0's domain.
async function mintAnonymousSession(): Promise<string> {
  if (import.meta.server) {
    throw new Error('useAnonymousSession must only run in the browser')
  }

  const { domain, clientId, audience } = useRuntimeConfig().public.anonymousSessions

  const response = await $fetch<AnonymousTokenResponse>(`https://${domain}/anonymous/token`, {
    method: 'POST',
    credentials: 'include',
    body: { client_id: clientId, audience, scope: 'anon' }
  })

  cachedToken = {
    accessToken: response.access_token,
    expiresAt: Date.now() + response.expires_in * 1000
  }

  return cachedToken.accessToken
}

export function useAnonymousSession() {
  function ensureSession(): Promise<string> {
    if (cachedToken && cachedToken.expiresAt > Date.now() + 10_000) {
      return Promise.resolve(cachedToken.accessToken)
    }

    pendingMint ??= mintAnonymousSession().finally(() => {
      pendingMint = undefined
    })

    return pendingMint
  }

  return {
    ensureSession,
    getAccessToken: ensureSession
  }
}
