<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
</script>

<template>
  <main class="wrap error-page">
    <p class="eyebrow">{{ error.statusCode }}</p>
    <h1>{{ error.statusCode === 404 ? 'Страница не найдена' : 'Что-то пошло не так' }}</h1>
    <button class="button primary" type="button" @click="clearError({ redirect: '/' })">К каталогу</button>
  </main>
</template>
