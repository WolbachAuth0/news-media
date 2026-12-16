<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string

const { data: articles } = await useFetch<ArticleSummary[]>('/api/articles', {
  key: `articles-category-${slug}`,
  query: { category: slug }
})

const categoryName = computed(() => articles.value?.[0]?.category?.name ?? slug)

useSeoMeta({
  title: () => `${categoryName.value} — The Signal0`
})
</script>

<template>
  <UContainer class="py-8">
    <UPageHero
      :title="categoryName"
      :ui="{ title: 'text-info-500', description: 'text-info-500' }"
    />

    <CategoryNav class="mb-6" />

    <ArticleList :articles="articles ?? []" />
  </UContainer>
</template>
