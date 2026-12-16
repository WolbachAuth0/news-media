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

      <h1 class="mb-4 text-3xl font-bold tracking-tight text-highlighted">
        {{ article.title }}
      </h1>

      <p class="text-lg text-muted">
        {{ article.teaser }}
      </p>
    </UCard>
  </UContainer>
</template>
