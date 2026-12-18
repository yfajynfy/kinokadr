<script setup lang="ts">
const props = defineProps<{ filmId: string }>()
const route = useRoute()
const { ready, user, ratings, summary, rate } = useLibrary()
const result = computed(() => summary(props.filmId))
const ownRating = computed(() => ratings.value[props.filmId] ?? null)
const error = ref('')

function setRating(value: number | null) {
  error.value = ''
  try { rate(props.filmId, value) } catch (cause) { error.value = (cause as Error).message }
}
</script>

<template>
  <section class="rating-panel" aria-labelledby="rating-title">
    <div class="rating-summary">
      <span class="rating-value">{{ result.average === null ? '—' : result.average.toFixed(1) }}<small> / 10</small></span>
      <div><h2 id="rating-title">Рейтинг зрителей</h2><p class="muted">{{ result.count ? 'Оценок: ' + result.count : 'Пока нет оценок. Будьте первым!' }}</p></div>
    </div>
    <template v-if="ready && user">
      <fieldset class="rating-fieldset">
        <legend>{{ ownRating ? 'Ваша оценка — ' + ownRating + ' из 10' : 'Как вам фильм?' }}</legend>
        <div class="rating-options">
          <label v-for="value in 10" :key="value" :class="['rating-option', { active: ownRating === value }]">
            <input type="radio" :name="'rating-' + filmId" :value="value" :checked="ownRating === value" @change="setRating(value)">
            <span>{{ value }}</span>
          </label>
        </div>
      </fieldset>
      <button v-if="ownRating" class="text-button" type="button" @click="setRating(null)">Удалить мою оценку</button>
    </template>
    <p v-else-if="ready" class="muted"><NuxtLink :to="{ path: '/login', query: { redirect: route.fullPath } }">Войдите</NuxtLink>, чтобы поставить оценку.</p>
    <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    <p class="local-note">Оценки пользователей этого браузера.</p>
  </section>
</template>
