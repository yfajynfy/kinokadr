<script setup lang="ts">
useSeoMeta({ title: 'Мой профиль', robots: 'noindex, nofollow' })
const { ready, user, favorites, ratings, logout } = useLibrary()
const { data, status, refresh } = await useFetch('/api/films/cards', { default: () => [] })
const ratedFilms = computed(() => data.value.filter(film => ratings.value[film.id]))
const error = ref('')
async function signOut() {
  try { logout(); await navigateTo('/') } catch (cause) { error.value = (cause as Error).message }
}
</script>

<template>
  <section class="personal-page">
    <template v-if="ready && user">
      <div class="account-heading"><div><p class="eyebrow">Мой профиль</p><h1>{{ user.name }}</h1><p class="muted">{{ user.email }}</p></div><button type="button" class="button" @click="signOut">Выйти</button></div>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <p class="local-note">Аккаунт, избранное и оценки сохранены в этом браузере.</p>
      <NuxtLink to="/favorites" class="collection-link"><span>Избранное</span><strong>{{ favorites.length }}</strong><span aria-hidden="true">→</span></NuxtLink>
      <h2 class="filmography-title">Мои оценки</h2>
      <div v-if="status === 'error'" class="state"><p>Не удалось загрузить фильмы.</p><button class="button" @click="refresh()">Повторить</button></div>
      <div v-else-if="ratedFilms.length" class="grid"><div v-for="film in ratedFilms" :key="film.id"><p class="own-score">Ваша оценка: {{ ratings[film.id] }} / 10</p><FilmCard :film="film" /></div></div>
      <div v-else class="state"><p>Оцените фильм на его странице — он появится здесь.</p><NuxtLink to="/" class="button">К каталогу</NuxtLink></div>
    </template>
    <p v-else-if="!ready" class="state" role="status">Загрузка профиля…</p>
    <div v-else class="state personal-state"><h1>Мой профиль</h1><p>Войдите в свой аккаунт.</p><NuxtLink to="/login?redirect=/account" class="button primary">Войти</NuxtLink></div>
  </section>
</template>
