<script setup lang="ts">
defineProps<{
  articles: ArticleSummary[]
}>()
</script>

<template>
  <AppStateMessage
    v-if="articles.length === 0"
    message="No articles found."
  />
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
