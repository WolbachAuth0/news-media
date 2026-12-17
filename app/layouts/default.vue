<script setup lang="ts">
const user = useUser()
const { status: readingStatus, ensure: ensureReadingStatus } = useReadingStatus()

onMounted(() => {
  ensureReadingStatus()
})

const accountItems = computed(() => [
  [
    { label: 'Bookmarks', icon: 'i-lucide-bookmark', to: '/bookmarks' },
    { label: 'Profile', icon: 'i-lucide-user', to: '/profile' }
  ],
  [
    { label: 'Log out', icon: 'i-lucide-log-out', to: '/auth/logout' }
  ]
])
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <UHeader>
      <template #left>
        <NuxtLink
          to="/"
          class="text-xl font-bold tracking-tight text-highlighted"
        >
          The Signal0
        </NuxtLink>
      </template>

      <template #default>
        <CategoryNav />
      </template>

      <template #right>
        <UBadge
          v-if="readingStatus"
          color="info"
          variant="subtle"
          class="hidden sm:inline-flex"
        >
          {{ readingStatus.subscribed ? 'Unlimited reads' : `${readingStatus.remaining} free read${readingStatus.remaining === 1 ? '' : 's'} left` }}
        </UBadge>

        <UButton
          to="/about"
          variant="ghost"
          color="neutral"
          class="hidden lg:inline-flex"
        >
          About
        </UButton>

        <UButton
          to="https://github.com/WolbachAuth0/news-media"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="GitHub"
          color="neutral"
          variant="ghost"
        />
        <UColorModeButton />

        <UDropdownMenu
          v-if="user"
          :items="accountItems"
        >
          <UButton
            variant="ghost"
            color="neutral"
            trailing-icon="i-lucide-chevron-down"
          >
            {{ user.name ?? user.email ?? 'Account' }}
          </UButton>
        </UDropdownMenu>
        <UButton
          v-else
          to="/auth/login"
          variant="ghost"
          color="neutral"
        >
          Log in
        </UButton>
      </template>

      <template #body>
        <div class="flex flex-col gap-6">
          <CategoryNav />

          <UBadge
            v-if="readingStatus"
            color="info"
            variant="subtle"
            class="self-start sm:hidden"
          >
            {{ readingStatus.subscribed ? 'Unlimited reads' : `${readingStatus.remaining} free read${readingStatus.remaining === 1 ? '' : 's'} left` }}
          </UBadge>

          <UButton
            to="/about"
            variant="ghost"
            color="neutral"
            class="lg:hidden self-start"
          >
            About
          </UButton>
        </div>
      </template>
    </UHeader>

    <UMain class="flex-1">
      <slot />
    </UMain>

    <UFooter :ui="{ root: 'border-t border-muted' }">
      <template #left>
        <p class="text-sm text-muted">
          © {{ new Date().getFullYear() }} The Signal0 — an Auth0 demo application.
        </p>
      </template>
    </UFooter>
  </div>
</template>
