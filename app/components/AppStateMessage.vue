<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'empty' | 'loading' | 'error'
  message: string
}>(), {
  variant: 'empty'
})
</script>

<template>
  <p
    v-if="variant === 'error'"
    class="text-sm text-error"
  >
    {{ message }}
  </p>
  <div
    v-else
    class="py-12 text-center text-muted"
  >
    {{ message }}
  </div>
</template>
