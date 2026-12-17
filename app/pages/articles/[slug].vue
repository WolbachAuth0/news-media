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
  title: () => `${article.value?.title} — The Signal`,
  description: () => article.value?.teaser
})

const { getAccessToken } = useAuthToken()
const user = useUser()
const router = useRouter()
const { status: readingStatus, ensure: ensureReadingStatus, refresh: refreshReadingStatus } = useReadingStatus()

const body = ref<string | null>(null)
const blockedTier = ref<ReadTier | null>(null)
const readLoading = ref(false)
const readError = ref(false)
const subscribing = ref(false)
const subscribeError = ref(false)

const subscribeReturnTo = `/auth/login?returnTo=${encodeURIComponent(`/articles/${slug}?autoSubscribe=1`)}`
const signupReturnTo = `/auth/signup?returnTo=${encodeURIComponent(`/articles/${slug}`)}`

onMounted(async () => {
  // Best-effort — the read button still works without this.
  await ensureReadingStatus()

  // Lands here after the anonymous-blocked banner's "subscribe" link sends
  // the reader through login — finish the subscribe they asked for before
  // logging in, then unlock the article, instead of making them click twice.
  if (route.query.autoSubscribe === '1' && user.value) {
    await router.replace({ query: {} })
    await subscribe()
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
    await refreshReadingStatus()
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
    await refreshReadingStatus()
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
        >
          <template #description>
            <ULink
              :to="signupReturnTo"
              class="underline font-medium"
            >Sign up</ULink>,
            <ULink
              :to="subscribeReturnTo"
              class="underline font-medium"
            >subscribe</ULink> or
            <ULink
              :to="`/auth/login?returnTo=/articles/${slug}`"
              class="underline font-medium"
            >login</ULink> to continue reading.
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

        <AppStateMessage
          v-else-if="readError"
          variant="error"
          message="Something went wrong loading this article. Please try again."
        />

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

          <UBadge
            v-if="readingStatus"
            :color="readingStatus.subscribed || readingStatus.remaining > 0 ? 'success' : 'error'"
            variant="subtle"
            class="hidden sm:inline-flex"
          >
            {{ readingStatus.subscribed ? 'Unlimited reads' : `${readingStatus.remaining} free read${readingStatus.remaining === 1 ? '' : 's'} left` }}
          </UBadge>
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
