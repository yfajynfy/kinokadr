<script setup lang="ts">
const props = withDefaults(defineProps<{ filmId: string; title: string; compact?: boolean }>(), { compact: false })
const route = useRoute()
const { user, ready, favorites, toggleFavorite } = useLibrary()
const selected = computed(() => favorites.value.includes(props.filmId))
const error = ref('')

async function toggle() {
  error.value = ''
  if (!user.value) return navigateTo({ path: '/login', query: { redirect: route.fullPath } })
  try { toggleFavorite(props.filmId) } catch (cause) { error.value = (cause as Error).message }
}
</script>

<template>
  <div :class="['favorite-control', { 'favorite-compact': compact }]">
    <button type="button" :class="['button', 'favorite-button', { selected }]" :disabled="!ready"
      :aria-pressed="selected" :aria-label="(selected ? 'Убрать из избранного: ' : 'В избранное: ') + title"
      :title="selected ? 'Убрать из избранного' : 'В избранное'" @click="toggle">
      <svg width="19" height="19" viewBox="0 0 24 24" :fill="selected ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M19 21l-7-4-7 4V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1z" /></svg>
      <span v-if="!compact">{{ selected ? 'В избранном' : 'В избранное' }}</span>
    </button>
    <p v-if="error" class="form-error favorite-error" role="alert">{{ error }}</p>
  </div>
</template>
