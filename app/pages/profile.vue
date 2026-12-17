<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const user = useUser()
const requestFetch = useRequestFetch()

const { data: apiResult, error, refresh, pending } = await useAsyncData('profile-api-check', async () => {
  const { accessToken, idToken } = await requestFetch('/api/auth/token')
  const [me, readingStatus] = await Promise.all([
    requestFetch('/api/me', { headers: { authorization: `Bearer ${accessToken}` } }),
    requestFetch<ReadingStatus>('/api/me/reading-status', { headers: { authorization: `Bearer ${accessToken}` } })
  ])
  return { ...me, readingStatus, accessToken, idToken }
})

useSeoMeta({
  title: 'Profile — The Signal0'
})

function decodeJwtPayload(token: string): unknown {
  const payload = token.split('.')[1] ?? ''
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(base64))
}

const idTokenDecoded = computed(() => (apiResult.value?.idToken ? decodeJwtPayload(apiResult.value.idToken) : null))
const accessTokenDecoded = computed(() => (apiResult.value?.accessToken ? decodeJwtPayload(apiResult.value.accessToken) : null))
</script>

<template>
  <UContainer class="py-8">
    <UPageCard
      title="Your profile"
      :description="user?.name ?? user?.email ?? 'Signed in'"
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

    <UPageCard
      v-if="apiResult"
      title="Token Inspector"
      description="The raw and decoded ID and access tokens issued for your current session."
      class="mt-6"
    >
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="space-y-4">
          <UCard title="ID Token">
            <Shiki
              lang="text"
              theme="github-dark"
              :code="apiResult.idToken ?? ''"
              class="text-sm p-4 overflow-auto outline rounded-xl whitespace-pre-wrap break-all"
            />
          </UCard>

          <UCard title="Access Token">
            <Shiki
              lang="text"
              theme="github-dark"
              :code="apiResult.accessToken ?? ''"
              class="text-sm p-4 overflow-auto outline rounded-xl whitespace-pre-wrap break-all"
            />

            <template #footer>
              <UButton
                label="Refresh"
                icon="i-lucide-refresh-cw"
                :loading="pending"
                @click="refresh()"
              />
            </template>
          </UCard>
        </div>

        <div class="space-y-4">
          <UCard title="ID Token (decoded)">
            <Shiki
              lang="json"
              theme="github-dark"
              :code="JSON.stringify(idTokenDecoded, null, 2)"
              class="text-sm p-4 overflow-auto outline rounded-xl"
            />
          </UCard>

          <UCard title="Access Token (decoded)">
            <Shiki
              lang="json"
              theme="github-dark"
              :code="JSON.stringify(accessTokenDecoded, null, 2)"
              class="text-sm p-4 overflow-auto outline rounded-xl"
            />
          </UCard>
        </div>
      </div>
    </UPageCard>
  </UContainer>
</template>
