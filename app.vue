<script setup lang="ts">
const { user, ready, favorites, storageError } = useLibrary()
</script>

<template>
  <div class="site">
    <a href="#main" class="skip">К содержимому</a>
    <header class="site-header">
      <div class="wrap header-inner">
        <NuxtLink to="/" class="brand"><span class="brand-icon" aria-hidden="true">▶</span>Кино<span>кадр</span></NuxtLink>
        <nav class="header-nav" aria-label="Главная навигация">
          <NuxtLink to="/" class="nav-link">Каталог</NuxtLink>
          <NuxtLink to="/favorites" class="nav-link">Избранное<span v-if="ready && favorites.length" class="nav-count">{{ favorites.length }}</span></NuxtLink>
          <NuxtLink v-if="ready && user" to="/account" class="button account-link">{{ user.name }}</NuxtLink>
          <NuxtLink v-else to="/login" class="button account-link">Войти</NuxtLink>
        </nav>
      </div>
    </header>
    <main id="main" class="wrap main"><p v-if="storageError" class="storage-alert" role="alert">{{ storageError }}</p><NuxtPage /></main>
    <footer class="site-footer"><div class="wrap footer-inner"><span>Кинокадр</span><a href="https://www.themoviedb.org/" rel="noreferrer">Изображения — TMDB</a></div></footer>
  </div>
</template>

