<script setup lang="ts">
defineProps<{ src?: string; name: string }>()
const failed = ref(false)
</script>

<template>
  <div class="person-photo">
    <img v-if="src && !failed" :src="src" :alt="name" width="330" height="440" loading="lazy" decoding="async" @error="failed = true">
    <span v-else class="person-placeholder" aria-hidden="true">{{ name.split(' ').map(part => part[0]).slice(0, 2).join('') }}</span>
  </div>
</template>
