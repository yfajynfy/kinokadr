<script setup lang="ts">
const props = defineProps<{
  film: { id: string; title: string; year: number; genres: string[]; poster: string; description?: string; role?: string }
  showDescription?: boolean
}>()

const failed = ref(false)
const { summary } = useLibrary()
const score = computed(() => summary(props.film.id))
</script>

<template>
  <article class="film-card">
    <NuxtLink class="film-card-link" :to="'/films/' + film.id" :prefetch="false">
    <div class="poster">
      <img v-if="!failed" :src="film.poster" alt="" width="342" height="513" loading="lazy" decoding="async" @error="failed = true">
      <span v-else class="poster-placeholder" aria-hidden="true">▶</span>
    </div>
    <div class="film-copy">
      <h3>{{ film.title }}</h3>
      <p>{{ film.year }} <span aria-hidden="true">·</span> {{ film.genres[0] }}</p>
      <p class="card-score"><span aria-hidden="true">★</span> {{ score.average === null ? 'Нет оценок' : score.average.toFixed(1) + ' / 10' }}</p>
    </div>
    <p v-if="showDescription && film.role" class="film-role">{{ film.role }}</p>
    <p v-if="showDescription && film.description" class="film-synopsis">{{ film.description }}</p>
    </NuxtLink>
    <FavoriteButton :film-id="film.id" :title="film.title" compact />
  </article>
</template>
