import { LIBRARY_KEY, createLocalAccount, emptyLibrary, hashPassword, parseLibrary, ratingSummary } from '~/utils/localLibrary'
import type { LocalLibrary } from '~/utils/localLibrary'

export function useLibrary() {
  const library = useState<LocalLibrary>('local-library', emptyLibrary)
  const ready = useState('library-ready', () => false)
  const storageError = useState('library-error', () => '')
  const user = computed(() => {
    const account = library.value.accounts.find(account => account.id === library.value.currentUserId)
    return account ? { id: account.id, name: account.name, email: account.email } : null
  })
  const account = computed(() => library.value.accounts.find(account => account.id === user.value?.id))
  const favorites = computed(() => account.value?.favorites ?? [])
  const ratings = computed(() => account.value?.ratings ?? {})

  function initialize() {
    try {
      library.value = parseLibrary(localStorage.getItem(LIBRARY_KEY))
      storageError.value = ''
    } catch {
      library.value = emptyLibrary()
      storageError.value = 'Не удалось прочитать данные браузера. Проверьте доступ к localStorage.'
    }
    ready.value = true
  }

  function commit(change: (data: LocalLibrary) => void) {
    if (!import.meta.client || !ready.value) throw new Error('Хранилище ещё загружается.')
    let data: LocalLibrary
    try { data = parseLibrary(localStorage.getItem(LIBRARY_KEY)) } catch {
      throw new Error('Не удалось прочитать сохранённые данные. Изменения не сохранены.')
    }
    change(data)
    try { localStorage.setItem(LIBRARY_KEY, JSON.stringify(data)) } catch {
      throw new Error('Не удалось сохранить данные. Разрешите localStorage и проверьте свободное место.')
    }
    library.value = data
    storageError.value = ''
  }

  async function register(name: string, email: string, password: string) {
    const newAccount = await createLocalAccount(name, email, password)
    commit(data => {
      if (data.accounts.some(entry => entry.email === newAccount.email)) throw new Error('Этот email уже зарегистрирован в этом браузере.')
      data.accounts.push(newAccount)
      data.currentUserId = newAccount.id
    })
  }

  async function login(email: string, password: string) {
    const data = parseLibrary(localStorage.getItem(LIBRARY_KEY))
    const found = data.accounts.find(entry => entry.email === email.trim().toLowerCase())
    if (!found || password.length > 128 || await hashPassword(password, found.salt) !== found.passwordHash) {
      throw new Error('Неверный email или пароль.')
    }
    commit(data => { data.currentUserId = data.accounts.find(entry => entry.id === found.id)?.id ?? null })
  }

  function logout() { commit(data => { data.currentUserId = null }) }

  function updateAccount(change: (entry: LocalLibrary['accounts'][number]) => void) {
    const id = user.value?.id
    commit(data => {
      const entry = data.accounts.find(entry => entry.id === id && data.currentUserId === id)
      if (!entry) throw new Error('Войдите в аккаунт, чтобы сохранить изменения.')
      change(entry)
    })
  }

  function toggleFavorite(filmId: string) {
    updateAccount(entry => {
      entry.favorites = entry.favorites.includes(filmId) ? entry.favorites.filter(id => id !== filmId) : [filmId, ...entry.favorites]
    })
  }

  function rate(filmId: string, value: number | null) {
    if (value !== null && (!Number.isInteger(value) || value < 1 || value > 10)) throw new Error('Выберите оценку от 1 до 10.')
    updateAccount(entry => {
      if (value === null) delete entry.ratings[filmId]
      else entry.ratings[filmId] = value
    })
  }

  return { ready: readonly(ready), storageError: readonly(storageError), user, favorites, ratings,
    initialize, register, login, logout, toggleFavorite, rate,
    summary: (filmId: string) => ratingSummary(library.value, filmId) }
}
