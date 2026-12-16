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
