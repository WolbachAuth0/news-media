<script setup lang="ts">
const user = useUser()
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

      <template #right>
        <UColorModeButton />

        <template v-if="user">
          <UButton
            to="/bookmarks"
            variant="ghost"
            color="neutral"
          >
            Bookmarks
          </UButton>
          <UButton
            to="/profile"
            variant="ghost"
            color="neutral"
          >
            {{ user.name ?? user.email ?? 'Profile' }}
          </UButton>
          <UButton
            to="/auth/logout"
            variant="ghost"
            color="neutral"
          >
            Log out
          </UButton>
        </template>
        <UButton
          v-else
          to="/auth/login"
          variant="ghost"
          color="neutral"
        >
          Log in
        </UButton>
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
