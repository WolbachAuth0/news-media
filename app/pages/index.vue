<script setup lang="ts">
const { data: articles } = await useFetch<ArticleSummary[]>('/api/articles', {
  key: 'articles-all'
})

useSeoMeta({
  title: 'The Signal',
  description: 'An online magazine demonstrating Auth0 Anonymous Sessions and metered reading.'
})
</script>

<template>
  <UContainer class="py-8">
    <UPageHero
      title="The Signal"
      description="Technology, Business, Culture, Science, and Security — read a few stories for free, sign in for more, subscribe for everything."
      :ui="{ title: 'text-info-500', description: 'text-info-500' }"
    />

    <CategoryNav class="mb-6" />

    <ArticleList :articles="articles ?? []" />
  </UContainer>
</template>
