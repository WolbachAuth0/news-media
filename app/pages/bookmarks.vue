<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const store = useBookmarksStore()

// Fetching here (not during SSR setup) because the store's requests go
// through the global $fetch, which doesn't forward the cookie session
// during SSR — see useAuthToken/getAccessToken.
onMounted(() => {
  if (!store.loaded) {
    store.fetchBookmarks()
  }
})

useSeoMeta({
  title: 'Your bookmarks — The Signal0'
})
</script>

<template>
  <UContainer class="py-8">
    <UPageHero
      title="Your bookmarks"
      :ui="{ title: 'text-info-500' }"
    />

    <div
      v-if="!store.loaded"
      class="py-12 text-center text-muted"
    >
      Loading…
    </div>

    <div
      v-else-if="store.bookmarks.length === 0"
      class="py-12 text-center text-muted"
    >
      No bookmarks yet. Browse articles and tap the bookmark icon to save one.
    </div>

    <ul
      v-else
      class="flex flex-col gap-4"
    >
      <li
        v-for="article in store.bookmarks"
        :key="article.id"
      >
        <UCard>
          <div class="flex items-start justify-between gap-4">
            <div>
              <NuxtLink
                :to="`/articles/${article.slug}`"
                class="font-semibold text-highlighted hover:underline"
              >
                {{ article.title }}
              </NuxtLink>
              <p class="mt-1 text-sm text-muted">
                {{ article.teaser }}
              </p>
              <div class="mt-2 flex items-center gap-2 text-xs text-muted">
                <span v-if="article.category">{{ article.category.name }}</span>
                <span>·</span>
                <time :datetime="article.published_at">
                  {{ new Date(article.published_at).toLocaleDateString() }}
                </time>
              </div>
            </div>
            <BookmarkButton :article-id="article.id" />
          </div>
        </UCard>
      </li>
    </ul>
  </UContainer>
</template>
