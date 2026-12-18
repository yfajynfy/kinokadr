<script setup lang="ts">
const props = defineProps<{ mode: 'login' | 'register' }>()
const route = useRoute()
const { ready, user, register, login } = useLibrary()
const name = ref('')
const email = ref('')
const password = ref('')
const confirmation = ref('')
const busy = ref(false)
const error = ref('')
const isRegister = computed(() => props.mode === 'register')
const destination = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') ? value : '/account'
})

async function submit() {
  error.value = ''
  if (isRegister.value && password.value !== confirmation.value) { error.value = 'Пароли не совпадают.'; return }
  busy.value = true
  try {
    if (isRegister.value) await register(name.value, email.value, password.value)
    else await login(email.value, password.value)
    password.value = ''
    confirmation.value = ''
    await navigateTo(destination.value)
  } catch (cause) {
    error.value = (cause as Error).message || 'Не удалось войти. Попробуйте ещё раз.'
  } finally { busy.value = false }
}
</script>

<template>
  <section class="auth-panel">
    <p class="eyebrow">Ваш Кинокадр</p>
    <h1>{{ isRegister ? 'Регистрация' : 'С возвращением' }}</h1>
    <p class="muted auth-description">Сохраняйте любимые фильмы и оценивайте просмотренное.</p>
    <div v-if="ready && user" class="auth-signed-in">
      <p>Вы уже вошли как {{ user.name }}.</p>
      <NuxtLink :to="destination" class="button primary">Продолжить</NuxtLink>
    </div>
    <form v-else class="auth-form" @submit.prevent="submit">
      <div v-if="isRegister" class="form-field">
        <label for="auth-name">Имя</label>
        <input id="auth-name" v-model="name" name="name" autocomplete="nickname" minlength="2" maxlength="40" required :disabled="busy" placeholder="Как к вам обращаться">
      </div>
      <div class="form-field">
        <label for="auth-email">Email</label>
        <input id="auth-email" v-model="email" name="email" type="email" autocomplete="email" maxlength="254" required :disabled="busy" placeholder="you@example.com">
      </div>
      <div class="form-field">
        <label for="auth-password">Пароль</label>
        <input id="auth-password" v-model="password" name="password" type="password" :autocomplete="isRegister ? 'new-password' : 'current-password'" :minlength="isRegister ? 8 : undefined" maxlength="128" required :disabled="busy" :aria-describedby="isRegister ? 'password-hint' : undefined">
        <small v-if="isRegister" id="password-hint" class="muted">От 8 до 128 символов.</small>
      </div>
      <div v-if="isRegister" class="form-field">
        <label for="auth-confirmation">Повторите пароль</label>
        <input id="auth-confirmation" v-model="confirmation" name="confirmation" type="password" autocomplete="new-password" minlength="8" maxlength="128" required :disabled="busy">
      </div>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <button class="button primary auth-submit" type="submit" :disabled="busy || !ready">{{ busy ? 'Подождите…' : isRegister ? 'Создать аккаунт' : 'Войти' }}</button>
      <p class="auth-switch">{{ isRegister ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?' }} <NuxtLink :to="{ path: isRegister ? '/login' : '/register', query: route.query.redirect ? { redirect: destination } : {} }">{{ isRegister ? 'Войти' : 'Зарегистрироваться' }}</NuxtLink></p>
    </form>
    <p class="local-note">Локальный аккаунт: данные хранятся только в этом браузере. На другом устройстве они недоступны; очистка данных сайта удалит аккаунт.</p>
  </section>
</template>
