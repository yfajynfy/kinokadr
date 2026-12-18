<script setup lang="ts">
useSeoMeta({ title: 'Избранное', robots: 'noindex, nofollow' })
const { ready, user, favorites } = useLibrary()
const { data, status, refresh } = await useFetch('/api/films/cards', { default: () => [] })
const films = computed(() => favorites.value.flatMap(id => data.value.filter(film => film.id === id)))
</script>

<template>
  <section class="personal-page">
    <p class="eyebrow">Ваша коллекция</p>
    <h1>Избранное</h1>
    <p class="muted page-intro">Фильмы, к которым хочется вернуться.</p>
    <div v-if="!ready || status === 'pending'" class="grid" aria-busy="true"><FilmSkeleton v-for="index in 4" :key="index" /></div>
    <div v-else-if="!user" class="state personal-state"><p>Войдите, чтобы собирать свою коллекцию фильмов.</p><NuxtLink to="/login?redirect=/favorites" class="button primary">Войти</NuxtLink><NuxtLink to="/register?redirect=/favorites">Создать аккаунт</NuxtLink></div>
    <div v-else-if="status === 'error'" class="state"><p>Не удалось загрузить фильмы.</p><button class="button" @click="refresh()">Повторить</button></div>
    <template v-else-if="films.length"><p class="count collection-count">В коллекции: {{ films.length }}</p><div class="grid"><FilmCard v-for="film in films" :key="film.id" :film="film" /></div></template>
    <div v-else class="state personal-state"><p>Здесь пока пусто. Нажмите на закладку у понравившегося фильма.</p><NuxtLink to="/" class="button primary">Выбрать фильм</NuxtLink></div>
  </section>
</template>
