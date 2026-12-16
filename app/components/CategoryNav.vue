<script setup lang="ts">
const { data: categories } = await useFetch<Category[]>('/api/categories', {
  key: 'category-nav'
})

const route = useRoute()
</script>

<template>
  <nav class="flex flex-wrap gap-2">
    <UButton
      to="/"
      :variant="route.path === '/' ? 'solid' : 'ghost'"
      color="neutral"
      size="sm"
    >
      All
    </UButton>
    <UButton
      v-for="category in categories"
      :key="category.id"
      :to="`/category/${category.slug}`"
      :variant="route.path === `/category/${category.slug}` ? 'solid' : 'ghost'"
      color="neutral"
      size="sm"
    >
      {{ category.name }}
    </UButton>
  </nav>
</template>
