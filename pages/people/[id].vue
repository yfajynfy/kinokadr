<script setup lang="ts">
import type { PersonDetail } from '~/server/utils/library'

definePageMeta({ key: route => route.path })

const route = useRoute()
const { data: person, error } = await useFetch<PersonDetail>('/api/people/' + encodeURIComponent(String(route.params.id)))
if (error.value || !person.value) throw createError({
  statusCode: error.value?.statusCode ?? 404,
  statusMessage: error.value?.statusCode === 404 ? 'Персона не найдена' : 'Не удалось загрузить страницу персоны',
  fatal: true
})

useSeoMeta({ title: person.value.name, description: person.value.bio })
</script>

<template>
  <div v-if="person" class="detail">
    <NuxtLink to="/" class="breadcrumb">Каталог фильмов</NuxtLink>
    <article>
      <div :class="['person-intro', { 'actor-intro': person.kind === 'actor' }]">
        <div v-if="person.kind === 'actor'" class="actor-portrait">
          <PersonPhoto :src="person.photo" :name="person.name" />
          <p v-if="person.photoSource" class="photo-credit"><a :href="person.photoSource" target="_blank" rel="noopener noreferrer">Фото: {{ person.photoAuthor || 'Wikimedia Commons' }}</a><template v-if="person.photoLicense"> · <a v-if="person.photoLicenseUrl" :href="person.photoLicenseUrl" target="_blank" rel="noopener noreferrer">{{ person.photoLicense }}</a><span v-else>{{ person.photoLicense }}</span></template></p>
        </div>
        <div>
        <p class="eyebrow">{{ person.kind === 'actor' ? 'Актёрский состав' : 'Режиссёр' }}</p>
        <h1>{{ person.name }}</h1>
        <p class="original">{{ person.original }}</p>
        <p class="description">{{ person.bio }}</p>
        </div>
      </div>
      <h2 class="filmography-title">Фильмография в каталоге</h2>
      <div class="grid"><FilmCard v-for="film in person.films" :key="film.id" :film="film" :show-description="person.kind === 'actor'" /></div>
    </article>
  </div>
</template>

