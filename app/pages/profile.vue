<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const user = useUser()
const requestFetch = useRequestFetch()

const { data: apiResult, error } = await useAsyncData('profile-api-check', async () => {
  const { accessToken } = await requestFetch('/api/auth/token')
  const [me, readingStatus] = await Promise.all([
    requestFetch('/api/me', { headers: { authorization: `Bearer ${accessToken}` } }),
    requestFetch<ReadingStatus>('/api/me/reading-status', { headers: { authorization: `Bearer ${accessToken}` } })
  ])
  return { ...me, readingStatus }
})

useSeoMeta({
  title: 'Profile — The Signal'
})
</script>

<template>
  <UContainer class="py-8">
    <UPageCard
      title="Your profile"
      :description="user?.name ?? user?.email ?? 'Signed in'"
      spotlight
      spotlight-color="secondary"
    >
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt class="text-muted">
          Name
        </dt>
        <dd>{{ user?.name ?? '—' }}</dd>

        <dt class="text-muted">
          Email
        </dt>
        <dd>{{ user?.email ?? '—' }}</dd>

        <dt class="text-muted">
          Bearer-token round trip (<code>/api/auth/token</code> → <code>/api/me</code>)
        </dt>
        <dd>
          <span
            v-if="error"
            class="text-error"
          >Failed: {{ error.message }}</span>
          <span v-else-if="apiResult">Verified sub: <code>{{ apiResult.sub }}</code></span>
        </dd>

        <dt class="text-muted">
          Subscription
        </dt>
        <dd>
          <UBadge
            v-if="apiResult?.readingStatus.subscribed"
            color="success"
            variant="subtle"
          >
            Active
          </UBadge>
          <UBadge
            v-else
            color="neutral"
            variant="subtle"
          >
            Not subscribed
          </UBadge>
        </dd>
      </dl>
    </UPageCard>
  </UContainer>
</template>
