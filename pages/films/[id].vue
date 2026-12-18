<script setup lang="ts">
import type { FilmDetail } from '~/server/utils/library'

definePageMeta({ key: route => route.path })

const route = useRoute()
const { data: film, error } = await useFetch<FilmDetail>('/api/films/' + encodeURIComponent(String(route.params.id)))
if (error.value || !film.value) throw createError({
  statusCode: error.value?.statusCode ?? 404,
  statusMessage: error.value?.statusCode === 404 ? 'Фильм не найден' : 'Не удалось загрузить фильм',
  fatal: true
})

useSeoMeta({ title: film.value.title, description: film.value.description, ogImage: film.value.poster })
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Movie',
      name: film.value.title,
      alternateName: film.value.original,
      datePublished: String(film.value.year),
      description: film.value.description,
      genre: film.value.genres,
      actor: film.value.cast.map(person => ({ '@type': 'Person', name: person.name })),
      director: film.value.people.map(person => ({ '@type': 'Person', name: person.name }))
    })
  }]
})
const posterFailed = ref(false)
const watchPlatform = computed(() => film.value?.watch?.url.startsWith('https://www.ivi.ru/') ? 'Иви' : film.value?.watch?.url.startsWith('https://vkvideo.ru/') ? 'VK Видео' : 'Rutube')
</script>

<template>
  <div v-if="film" class="detail">
    <NuxtLink to="/" class="breadcrumb">Каталог фильмов</NuxtLink>
    <article class="film-detail">
      <div class="poster detail-poster">
        <img v-if="!posterFailed" :src="film.poster" :alt="'Постер фильма «' + film.title + '»'" width="342" height="513" @error="posterFailed = true">
        <span v-else class="poster-placeholder" aria-hidden="true">▶</span>
      </div>
      <div>
        <p class="eyebrow">Фильм</p>
        <h1>{{ film.title }}</h1>
        <p class="original">{{ film.original }}</p>
        <div class="chips"><span v-for="genre in film.genres" :key="genre">{{ genre }}</span></div>
        <dl class="facts">
          <div><dt>Год выпуска</dt><dd>{{ film.year }}</dd></div>
          <div><dt>Длительность</dt><dd>{{ film.minutes }} мин</dd></div>
          <div><dt>{{ film.people.length > 1 ? 'Режиссёры' : 'Режиссёр' }}</dt><dd><NuxtLink v-for="person in film.people" :key="person.id" :to="'/people/' + person.id">{{ person.name }}</NuxtLink></dd></div>
        </dl>
        <h2>О фильме</h2>
        <p class="description">{{ film.description }}</p>
        <div class="film-actions">
          <a v-if="film.watch" class="button primary" :href="film.watch.url" target="_blank" rel="noopener noreferrer">▶ Смотреть на {{ watchPlatform }} <span class="sr-only">(в новой вкладке)</span></a>
          <button v-else class="button" type="button" disabled>Смотреть · пока недоступно</button>
          <FavoriteButton :film-id="film.id" :title="film.title" />
        </div>
        <p v-if="film.watch" class="local-note">Откроется страница фильма на {{ watchPlatform }}. {{ film.watch.accessNote || (film.watch.loginRequired ? 'Для просмотра потребуется вход в аккаунт VK.' : 'Доступность зависит от платформы.') }}</p>
        <p v-else class="local-note">Ссылка на полную версию пока не найдена.</p>
      </div>
    </article>
    <FilmRating :film-id="film.id" />
    <section v-if="film.cast.length" class="cast-section" aria-labelledby="cast-title">
      <h2 id="cast-title">В главных ролях</h2>
      <div class="cast-grid">
        <NuxtLink v-for="person in film.cast" :key="person.id" :to="'/people/' + person.id" class="cast-card">
          <PersonPhoto :src="person.photo" :name="person.name" />
          <div class="cast-copy"><h3>{{ person.name }}</h3><p>{{ person.role }}</p></div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
