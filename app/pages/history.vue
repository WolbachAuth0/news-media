<script setup lang="ts">
import { h, resolveComponent } from 'vue'
import type { TableColumn } from '@nuxt/ui'

const history = ref<ReadArticle[] | null>(null)
const error = ref(false)

// Fetching client-side, not via useAsyncData/useRequestFetch, because a
// guest's token comes from a direct browser-to-Auth0-domain anonymous-session
// mint — see useAuthToken — which can't happen during SSR.
onMounted(async () => {
  try {
    const { getAccessToken } = useAuthToken()
    const { accessToken } = await getAccessToken()
    history.value = await $fetch<ReadArticle[]>('/api/me/history', {
      headers: { authorization: `Bearer ${accessToken}` }
    })
  } catch {
    error.value = true
  }
})

const historyColumns: TableColumn<ReadArticle>[] = [
  {
    accessorKey: 'title',
    header: 'Article',
    cell: ({ row }) => h(resolveComponent('NuxtLink'), {
      to: `/articles/${row.original.slug}`,
      class: 'font-medium text-highlighted hover:underline'
    }, () => row.original.title)
  },
  {
    accessorKey: 'category',
    header: 'Category',
    cell: ({ row }) => row.original.category?.name ?? '—'
  },
  {
    accessorKey: 'read_at',
    header: 'Read on',
    cell: ({ row }) => new Date(row.original.read_at).toLocaleDateString()
  }
]

useSeoMeta({
  title: 'History — The Signal'
})
</script>

<template>
  <UContainer class="py-8">
    <UPageCard
      title="History"
      spotlight
      spotlight-color="secondary"
    >
      <AppStateMessage
        v-if="error"
        variant="error"
        message="Something went wrong loading your history. Please try again."
      />
      <AppStateMessage
        v-else-if="history === null"
        variant="loading"
        message="Loading…"
      />
      <AppStateMessage
        v-else-if="history.length === 0"
        message="No articles read yet. Start reading to build your history."
      />
      <UTable
        v-else
        :data="history"
        :columns="historyColumns"
      />
    </UPageCard>
  </UContainer>
</template>
