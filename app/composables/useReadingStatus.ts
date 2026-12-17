// Shared reading-status cache (via useState, so it's per-request on the
// server and hydrated safely to the client) — the header's persistent
// indicator and the article page's "N free reads left" label both read from
// here instead of each independently fetching /api/me/reading-status.
// Works for anonymous guests too: useAuthToken() bridges to a minted
// anonymous-session token when there's no logged-in user.
export function useReadingStatus() {
  const status = useState<ReadingStatus | null>('reading-status', () => null)
  const pending = useState('reading-status-pending', () => false)

  // Client-only, like every other call through useAuthToken() — anonymous
  // session minting must happen in the browser, and the logged-in branch's
  // /api/auth/token call needs the global $fetch to carry the browser's
  // cookie session, which it doesn't during SSR.
  async function refresh() {
    const { getAccessToken } = useAuthToken()

    try {
      const { accessToken } = await getAccessToken()
      status.value = await $fetch<ReadingStatus>('/api/me/reading-status', {
        headers: { authorization: `Bearer ${accessToken}` }
      })
    } catch {
      // Best-effort — callers degrade gracefully when status stays null.
    }
  }

  async function ensure() {
    if (status.value || pending.value) {
      return
    }

    pending.value = true

    try {
      await refresh()
    } finally {
      pending.value = false
    }
  }

  return { status, refresh, ensure }
}
