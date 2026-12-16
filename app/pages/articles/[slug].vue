<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string

const { data: article } = await useFetch<ArticleSummary>(`/api/articles/${slug}`, {
  key: `article-${slug}`
})

if (!article.value) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

useSeoMeta({
  title: () => `${article.value?.title} — The Signal0`,
  description: () => article.value?.teaser
})

const { getAccessToken } = useAuthToken()

const body = ref<string | null>(null)
const blockedTier = ref<ReadTier | null>(null)
const readingStatus = ref<ReadingStatus | null>(null)
const readLoading = ref(false)
const readError = ref(false)
const subscribing = ref(false)
const subscribeError = ref(false)

// Pure status check, safe to run on mount — unlike the read endpoint below,
// this never records a read.
onMounted(async () => {
  try {
    const { accessToken } = await getAccessToken()
    readingStatus.value = await $fetch<ReadingStatus>('/api/me/reading-status', {
      headers: { authorization: `Bearer ${accessToken}` }
    })
  } catch {
    // Best-effort — the read button still works without this.
  }
})

async function readFullArticle() {
  readLoading.value = true
  readError.value = false
  blockedTier.value = null

  try {
    const { accessToken } = await getAccessToken()
    const result = await $fetch<ArticleDetail>(`/api/articles/${slug}/read`, {
      method: 'POST',
      headers: { authorization: `Bearer ${accessToken}` }
    })
    body.value = result.body
  } catch (error) {
    const data = (error as { data?: { data?: ReadLimitReachedData } })?.data?.data
    if (data?.code === 'READ_LIMIT_REACHED') {
      blockedTier.value = data.tier
    } else {
      readError.value = true
    }
  } finally {
    readLoading.value = false
  }
}

// Mocked subscribe — unlocks unlimited reads, so immediately retries the
// read that triggered the blocked state rather than leaving the user to
// click "Read full article" a second time.
async function subscribe() {
  subscribing.value = true
  subscribeError.value = false

  try {
    const { accessToken } = await getAccessToken()
    await $fetch('/api/subscribe', {
      method: 'POST',
      headers: { authorization: `Bearer ${accessToken}` }
    })
    await readFullArticle()
  } catch {
    subscribeError.value = true
  } finally {
    subscribing.value = false
  }
}
</script>

<template>
  <UContainer
    v-if="article"
    class="py-8"
  >
    <UCard>
      <div class="mb-6 flex items-center gap-2 text-sm text-muted">
        <span v-if="article.category">{{ article.category.name }}</span>
        <span>·</span>
        <time :datetime="article.published_at">
          {{ new Date(article.published_at).toLocaleDateString() }}
        </time>
      </div>

      <div class="mb-4 flex items-start justify-between gap-4">
        <h1 class="text-3xl font-bold tracking-tight text-highlighted">
          {{ article.title }}
        </h1>
        <BookmarkButton :article-id="article.id" />
      </div>

      <p class="text-lg text-muted">
        {{ article.teaser }}
      </p>

      <div class="mt-6">
        <p
          v-if="body"
          class="whitespace-pre-line text-base text-default"
        >
          {{ body }}
        </p>

        <UAlert
          v-else-if="blockedTier === 'anonymous'"
          color="info"
          variant="subtle"
          title="You've used your free reads"
          description="Log in to unlock more articles."
        >
          <template #actions>
            <UButton
              :to="`/auth/login?returnTo=/articles/${slug}`"
              color="info"
            >
              Log in
            </UButton>
          </template>
        </UAlert>

        <UAlert
          v-else-if="blockedTier === 'user'"
          color="info"
          variant="subtle"
          title="You've reached your reading limit"
          :description="subscribeError ? 'Something went wrong subscribing. Please try again.' : 'Subscribe for unlimited access to every article.'"
        >
          <template #actions>
            <UButton
              color="info"
              :loading="subscribing"
              @click="subscribe"
            >
              Subscribe
            </UButton>
          </template>
        </UAlert>

        <p
          v-else-if="readError"
          class="text-sm text-error"
        >
          Something went wrong loading this article. Please try again.
        </p>

        <div
          v-else
          class="flex items-center gap-4"
        >
          <UButton
            color="info"
            :loading="readLoading"
            @click="readFullArticle"
          >
            Read full article
          </UButton>
          <span
            v-if="readingStatus && !readingStatus.subscribed"
            class="text-sm text-muted"
          >
            {{ readingStatus.remaining }} free read{{ readingStatus.remaining === 1 ? '' : 's' }} left
          </span>
        </div>
      </div>
    </UCard>

    <UCard class="mt-6">
      <template #header>
        <h2 class="text-lg font-semibold text-highlighted">
          Comments
        </h2>
      </template>

      <CommentList :slug="slug" />
    </UCard>
  </UContainer>
</template>
