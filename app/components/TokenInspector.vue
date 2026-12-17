<script setup lang="ts">
const user = useUser()

const accessToken = ref('')
const idToken = ref('')
const loading = ref(false)
const error = ref(false)

function decodeJwtPayload(token: string): unknown {
  const payload = token.split('.')[1] ?? ''
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(base64))
}

const idTokenDecoded = computed(() => (idToken.value ? decodeJwtPayload(idToken.value) : null))
const accessTokenDecoded = computed(() => (accessToken.value ? decodeJwtPayload(accessToken.value) : null))

async function fetchTokens() {
  loading.value = true
  error.value = false

  try {
    if (user.value) {
      const result = await $fetch('/api/auth/token')
      accessToken.value = result.accessToken
      idToken.value = result.idToken ?? ''
    } else {
      idToken.value = ''
      accessToken.value = await useAnonymousSession().getAccessToken()
    }
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTokens()
})
</script>

<template>
  <UPageCard
    title="Token Inspector"
    :description="user ? 'The raw and decoded ID and access tokens issued for your signed-in session.' : 'The raw and decoded access token issued for your anonymous guest session. Guest sessions carry no ID token.'"
    spotlight
    spotlight-color="secondary"
  >
    <AppStateMessage
      v-if="error"
      variant="error"
      message="Failed to load tokens for this session."
    />

    <div
      v-else
      class="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <div class="space-y-4">
        <UCard
          v-if="idToken"
          title="ID Token"
        >
          <Shiki
            lang="text"
            theme="github-dark"
            :code="idToken"
            class="text-sm p-4 overflow-auto outline rounded-xl whitespace-pre-wrap break-all"
          />
        </UCard>

        <UCard title="Access Token">
          <Shiki
            lang="text"
            theme="github-dark"
            :code="accessToken"
            class="text-sm p-4 overflow-auto outline rounded-xl whitespace-pre-wrap break-all"
          />

          <template #footer>
            <UButton
              label="Refresh"
              icon="i-lucide-refresh-cw"
              :loading="loading"
              @click="fetchTokens()"
            />
          </template>
        </UCard>
      </div>

      <div class="space-y-4">
        <UCard
          v-if="idToken"
          title="ID Token (decoded)"
        >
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
</template>
