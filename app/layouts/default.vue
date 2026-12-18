<script setup lang="ts">
const user = useUser()
const { status: readingStatus, ensure: ensureReadingStatus } = useReadingStatus()

onMounted(() => {
  ensureReadingStatus()
})

const accountItems = computed(() => (user.value
  ? [
      [
        { label: 'Bookmarks', icon: 'i-lucide-bookmark', to: '/bookmarks' },
        { label: 'History', icon: 'i-lucide-history', to: '/history' },
        { label: 'Profile', icon: 'i-lucide-user', to: '/profile' },
        { label: 'Token Inspector', icon: 'i-lucide-bug-play', to: '/inspector' }
      ],
      [
        { label: 'Log out', icon: 'i-lucide-log-out', to: '/auth/logout' }
      ]
    ]
  : [
      [
        { label: 'History', icon: 'i-lucide-history', to: '/history' },
        { label: 'Log in', icon: 'i-lucide-log-in', to: '/auth/login' },
        { label: 'Token Inspector', icon: 'i-lucide-bug-play', to: '/inspector' }
      ]
    ]))
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <UHeader>
      <template #left>
        <NuxtLink
          to="/"
          class="flex items-center gap-2 text-xl font-bold tracking-tight text-highlighted"
        >
          <img
            src="~/assets/the-signal.svg"
            alt=""
            class="size-8"
          >
          The Signal
        </NuxtLink>
      </template>

      <template #default>
        <CategoryNav />
      </template>

      <template #right>
        <UBadge
          v-if="readingStatus"
          :color="readingStatus.subscribed || readingStatus.remaining > 0 ? 'success' : 'error'"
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

        <UDropdownMenu :items="accountItems">
          <UButton
            variant="ghost"
            color="neutral"
            trailing-icon="i-lucide-chevron-down"
          >
            {{ user?.name ?? user?.email ?? 'Guest' }}
          </UButton>
        </UDropdownMenu>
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
          © {{ new Date().getFullYear() }} The Signal — an Auth0 demo application.
        </p>
      </template>
    </UFooter>
  </div>
</template>
