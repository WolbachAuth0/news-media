<script setup lang="ts">
defineProps<{
  article: ArticleSummary
}>()
</script>

<template>
  <UPageCard
    :to="`/articles/${article.slug}`"
    :title="article.title"
    :description="article.teaser"
    spotlight
    spotlight-color="secondary"
  >
    <template #footer>
      <div class="flex items-center justify-between text-sm text-muted">
        <span v-if="article.category">{{ article.category.name }}</span>
        <time :datetime="article.published_at">
          {{ new Date(article.published_at).toLocaleDateString() }}
        </time>
      </div>
    </template>
  </UPageCard>
</template>
