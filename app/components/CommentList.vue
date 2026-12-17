<script setup lang="ts">
const props = defineProps<{
  slug: string
}>()

const user = useUser()
const { getAccessToken } = useAuthToken()

const { data: comments, refresh } = await useFetch<ArticleComment[]>(`/api/articles/${props.slug}/comments`, {
  key: `comments-${props.slug}`
})

const mySub = ref<string | null>(null)
const deletingId = ref<string | null>(null)
const deleteError = ref(false)

// Comments are public to view, so we can't rely on the list response to know
// which ones are "mine" — fetch the caller's verified sub separately,
// client-only, best-effort (delete buttons just won't show on failure).
onMounted(async () => {
  if (!user.value) {
    return
  }

  try {
    const { accessToken } = await getAccessToken()
    const result = await $fetch<{ sub: string }>('/api/me', {
      headers: { authorization: `Bearer ${accessToken}` }
    })
    mySub.value = result.sub
  } catch {
    // Best-effort.
  }
})

async function deleteComment(id: string) {
  deletingId.value = id
  deleteError.value = false

  try {
    const { accessToken } = await getAccessToken()
    await $fetch(`/api/comments/${id}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${accessToken}` }
    })
    await refresh()
  } catch {
    deleteError.value = true
  } finally {
    deletingId.value = null
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <CommentForm
      :slug="slug"
      @posted="refresh"
    />

    <AppStateMessage
      v-if="deleteError"
      variant="error"
      message="Something went wrong deleting your comment. Please try again."
    />

    <ul
      v-if="comments && comments.length > 0"
      class="flex flex-col gap-4"
    >
      <li
        v-for="comment in comments"
        :key="comment.id"
      >
        <div class="flex items-start justify-between gap-4 border-b border-muted pb-4">
          <div>
            <div class="flex items-center gap-2 text-sm font-medium text-highlighted">
              {{ comment.author_name }}
              <span class="text-xs font-normal text-muted">
                {{ new Date(comment.created_at).toLocaleDateString() }}
              </span>
            </div>
            <p class="mt-1 text-sm text-default">
              {{ comment.body }}
            </p>
          </div>
          <UButton
            v-if="mySub === comment.user_sub"
            icon="i-lucide-trash"
            color="error"
            variant="ghost"
            size="xs"
            :loading="deletingId === comment.id"
            aria-label="Delete comment"
            @click="deleteComment(comment.id)"
          />
        </div>
      </li>
    </ul>
    <AppStateMessage
      v-else
      message="No comments yet. Be the first to say something."
    />
  </div>
</template>
