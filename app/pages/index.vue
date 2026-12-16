<script setup lang="ts">
const { data: articles } = await useFetch<ArticleSummary[]>('/api/articles', {
  key: 'articles-all'
})

useSeoMeta({
  title: 'The Signal0',
  description: 'An online magazine demonstrating Auth0 Anonymous Sessions and metered reading.'
})
</script>

<template>
  <UContainer class="py-8">
    <UPageHero
      title="The Signal0"
      description="Technology, Business, Culture, Science, and Security — read a few stories for free, sign in for more, subscribe for everything."
    />

    <CategoryNav class="mb-6" />

    <ArticleList :articles="articles ?? []" />
  </UContainer>
</template>
