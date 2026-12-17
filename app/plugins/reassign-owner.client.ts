// Fires once per app load when logged in, handing off to /api/auth/reassign
// to carry over any prior anonymous session's article_reads. Watched rather
// than run once eagerly since useUser() isn't guaranteed to be populated yet
// on the very first tick after SSR hydration.
export default defineNuxtPlugin(() => {
  const user = useUser()
  const attempted = useState('reassign-owner-attempted', () => false)

  watch(user, async (value) => {
    if (!value || attempted.value) {
      return
    }

    attempted.value = true

    try {
      const { accessToken } = await $fetch('/api/auth/token')
      await $fetch('/api/auth/reassign', {
        method: 'POST',
        headers: { authorization: `Bearer ${accessToken}` }
      })
    } catch {
      // Best-effort — a failed reassignment doesn't block anything else.
    }
  }, { immediate: true })
})
