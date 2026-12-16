<script setup lang="ts">
const props = defineProps<{
  slug: string
}>()

const emit = defineEmits<{
  posted: []
}>()

const user = useUser()
const route = useRoute()
const { getAccessToken } = useAuthToken()

const authorName = ref(user.value?.name ?? '')
const body = ref('')
const submitting = ref(false)
const error = ref(false)

async function submit() {
  if (!user.value) {
    await navigateTo(`/auth/login?returnTo=${encodeURIComponent(route.fullPath)}`)
    return
  }

  if (!authorName.value.trim() || !body.value.trim()) {
    return
  }

  submitting.value = true
  error.value = false

  try {
    const { accessToken } = await getAccessToken()
    await $fetch(`/api/articles/${props.slug}/comments`, {
      method: 'POST',
      headers: { authorization: `Bearer ${accessToken}` },
      body: { authorName: authorName.value.trim(), body: body.value.trim() }
    })
    body.value = ''
    emit('posted')
  } catch {
    error.value = true
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form
    class="flex flex-col gap-3"
    @submit.prevent="submit"
  >
    <UInput
      v-if="user"
      v-model="authorName"
      placeholder="Your display name"
      maxlength="80"
    />
    <UTextarea
      v-model="body"
      placeholder="Add a comment…"
      :rows="3"
      maxlength="2000"
    />
    <div class="flex items-center gap-3">
      <UButton
        type="submit"
        color="info"
        :loading="submitting"
      >
        {{ user ? 'Post comment' : 'Log in to comment' }}
      </UButton>
      <span
        v-if="error"
        class="text-sm text-error"
      >
        Something went wrong posting your comment. Please try again.
      </span>
    </div>
  </form>
</template>
