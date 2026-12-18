<script setup lang="ts">
useSeoMeta({
  title: 'Каталог фильмов',
  description: 'Каталог фильмов с фильтрами по жанрам и годам, описаниями и фильмографиями режиссёров.'
})

const route = useRoute()
const router = useRouter()
const genre = computed(() => typeof route.query.genre === 'string' ? route.query.genre : '')
const year = computed(() => typeof route.query.year === 'string' ? route.query.year : '')
const { data, status, refresh } = await useFetch('/api/films', {
  query: { genre, year },
  lazy: true,
  default: () => ({ items: [], genres: [], years: [], total: 0, pageSize: 8 })
})

type Film = (NonNullable<typeof data.value>)['items'][number]
const extraFilms = ref<Film[]>([])
const nextPage = ref(2)
const isLoadingMore = ref(false)
const loadError = ref(false)
const sentinel = ref<HTMLElement | null>(null)
const pending = computed(() => status.value === 'pending' || status.value === 'idle')
const films = computed(() => [...data.value.items, ...extraFilms.value])
const remaining = computed(() => data.value.total - films.value.length)
let request: AbortController | undefined
let observer: IntersectionObserver | undefined

watch([genre, year], () => {
  request?.abort()
  request = undefined
  extraFilms.value = []
  nextPage.value = 2
  loadError.value = false
  isLoadingMore.value = false
}, { flush: 'sync' })

async function loadMore() {
  if (isLoadingMore.value || pending.value || remaining.value <= 0) return
  observer?.disconnect()
  isLoadingMore.value = true
  loadError.value = false
  const controller = new AbortController()
  request = controller
  try {
    const result = await $fetch('/api/films', {
      query: { genre: genre.value, year: year.value, page: nextPage.value },
      signal: controller.signal
    })
    if (request !== controller) return
    extraFilms.value.push(...result.items)
    nextPage.value++
  } catch {
    if (request === controller) loadError.value = true
  } finally {
    if (request === controller) {
      isLoadingMore.value = false
      request = undefined
    }
  }
}

function updateFilters(event: Event) {
  const values = new FormData(event.currentTarget as HTMLFormElement)
  return router.replace({
    query: {
      ...route.query,
      genre: String(values.get('genre') || '') || undefined,
      year: String(values.get('year') || '') || undefined
    }
  })
}

watchEffect(() => {
  const element = sentinel.value
  if (element && !pending.value && !isLoadingMore.value && !loadError.value) observer?.observe(element)
}, { flush: 'post' })

onMounted(() => {
  if (!('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) void loadMore()
  }, { rootMargin: '180px 0px' })
  if (sentinel.value) observer.observe(sentinel.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  request?.abort()
  request = undefined
})

function formatCount(count: number) {
  const category = new Intl.PluralRules('ru').select(count)
  return count + ' ' + (category === 'one' ? 'фильм' : category === 'few' ? 'фильма' : 'фильмов')
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <img class="hero-image" src="/posters/interstellar-wide.jpg" alt="" width="1280" height="720" fetchpriority="high">
    <div class="hero-copy">
      <p class="eyebrow"><span></span> Фильм в фокусе</p>
      <h1 id="hero-title">Интерстеллар</h1>
      <p class="hero-meta">2014 <span>·</span> Фантастика <span>·</span> 2 ч 49 мин</p>
      <p class="hero-description">Бывший пилот Купер отправляется за пределы Солнечной системы в поисках нового дома для человечества.</p>
      <NuxtLink to="/films/interstellar" class="button primary">О фильме</NuxtLink>
    </div>
  </section>

  <section class="catalog" aria-labelledby="catalog-title">
    <div class="catalog-header">
      <div>
        <h2 id="catalog-title">Каталог фильмов</h2>
        <p class="count" aria-live="polite">{{ pending ? 'Загрузка каталога…' : status === 'error' ? '' : formatCount(data.total) }}</p>
      </div>
      <form class="filters" @change="updateFilters" @submit.prevent>
        <div class="select-wrap">
          <label for="filter-genre" class="sr-only">Жанр</label>
          <select id="filter-genre" name="genre" :value="genre">
            <option value="">Все жанры</option>
            <option v-for="option in data.genres" :key="option" :value="option">{{ option }}</option>
          </select>
        </div>
        <div class="select-wrap">
          <label for="filter-year" class="sr-only">Год выпуска</label>
          <select id="filter-year" name="year" :value="year">
            <option value="">Все годы</option>
            <option v-for="option in data.years" :key="option" :value="String(option)">{{ option }}</option>
          </select>
        </div>
        <button v-if="genre || year" type="button" class="button reset" @click="router.replace({ query: {} })">Сбросить</button>
      </form>
    </div>
    <div v-if="pending" class="grid" aria-busy="true">
      <FilmSkeleton v-for="index in data.pageSize" :key="index" />
    </div>
    <div v-else-if="status === 'error'" class="state" role="alert">
      <p>Не удалось загрузить каталог.</p><button class="button" type="button" @click="refresh()">Повторить</button>
    </div>
    <div v-else-if="!films.length" class="state">
      <p>По выбранным фильтрам ничего не найдено.</p><button class="button" type="button" @click="router.replace({ query: {} })">Сбросить фильтры</button>
    </div>
    <template v-else>
      <div class="grid" :aria-busy="isLoadingMore">
        <FilmCard v-for="film in films" :key="film.id" :film="film" />
        <template v-if="isLoadingMore">
          <FilmSkeleton v-for="index in Math.min(remaining, data.pageSize)" :key="'next-' + index" />
        </template>
      </div>
      <div v-if="remaining > 0" ref="sentinel" class="feed-end">
        <span v-if="isLoadingMore" role="status">Загружаем фильмы…</span>
        <template v-else>
          <p v-if="loadError" role="alert">Не удалось загрузить следующую часть каталога.</p>
          <button class="button" type="button" @click="loadMore">{{ loadError ? 'Повторить' : 'Показать ещё' }}</button>
        </template>
      </div>
      <p v-else class="feed-end">Показаны все фильмы</p>
    </template>
  </section>
</template>


