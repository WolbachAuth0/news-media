<script setup lang="ts">
defineProps<{
  articles: ArticleSummary[]
}>()
</script>

<template>
  <div
    v-if="articles.length === 0"
    class="py-12 text-center text-muted"
  >
    No articles found.
  </div>
  <div
    v-else
    class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
  >
    <ArticleCard
      v-for="article in articles"
      :key="article.id"
      :article="article"
    />
  </div>
</template>
