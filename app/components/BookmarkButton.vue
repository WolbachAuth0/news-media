<script setup lang="ts">
const props = defineProps<{
  articleId: string
}>()

const user = useUser()
const route = useRoute()
const store = useBookmarksStore()

const loading = ref(false)
const error = ref(false)

onMounted(() => {
  if (user.value && !store.loaded) {
    store.fetchBookmarks()
  }
})

const bookmarked = computed(() => store.isBookmarked(props.articleId))

// No anonymous fallback — bookmarks require a real account.
async function toggle() {
  if (!user.value) {
    await navigateTo(`/auth/login?returnTo=${encodeURIComponent(route.fullPath)}`)
    return
  }

  loading.value = true
  error.value = false

  try {
    if (bookmarked.value) {
      await store.removeBookmark(props.articleId)
    } else {
      await store.addBookmark(props.articleId)
    }
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-end gap-1">
    <UButton
      :icon="bookmarked ? 'i-lucide-bookmark-check' : 'i-lucide-bookmark'"
      :color="bookmarked ? 'info' : 'neutral'"
      variant="ghost"
      :loading="loading"
      :aria-label="bookmarked ? 'Remove bookmark' : 'Add bookmark'"
      @click="toggle"
    />
    <AppStateMessage
      v-if="error"
      variant="error"
      message="Something went wrong. Please try again."
    />
  </div>
</template>
