export const LIBRARY_KEY = 'kinokadr.library.v1'

export interface LocalAccount {
  id: string
  name: string
  email: string
  salt: string
  passwordHash: string
  favorites: string[]
  ratings: Record<string, number>
}

export interface LocalLibrary {
  version: 1
  accounts: LocalAccount[]
  currentUserId: string | null
}

export const emptyLibrary = (): LocalLibrary => ({ version: 1, accounts: [], currentUserId: null })

export function parseLibrary(raw: string | null): LocalLibrary {
  if (!raw) return emptyLibrary()
  const data = JSON.parse(raw)
  if (data?.version !== 1 || !Array.isArray(data.accounts) ||
    !(data.currentUserId === null || typeof data.currentUserId === 'string')) throw new Error('Invalid library')
  const ids = new Set<string>()
  const emails = new Set<string>()
  for (const account of data.accounts) {
    if (!account || !['id', 'name', 'email', 'salt', 'passwordHash'].every(key => typeof account[key] === 'string') ||
      !/^[a-f0-9]{32}$/.test(account.salt) || !/^[a-f0-9]{64}$/.test(account.passwordHash) ||
      !Array.isArray(account.favorites) || !account.favorites.every((id: unknown) => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)) ||
      !account.ratings || typeof account.ratings !== 'object' || Array.isArray(account.ratings) ||
      !Object.entries(account.ratings).every(([id, value]) => /^[a-z0-9-]+$/.test(id) && Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 10) ||
      ids.has(account.id) || emails.has(account.email)) throw new Error('Invalid account')
    ids.add(account.id)
    emails.add(account.email)
  }
  if (data.currentUserId && !ids.has(data.currentUserId)) data.currentUserId = null
  return data
}

function hex(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function hashPassword(password: string, salt: string) {
  if (!globalThis.crypto?.subtle) throw new Error('Для входа нужен HTTPS или localhost.')
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  return hex(new Uint8Array(await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 600_000, hash: 'SHA-256'
  }, key, 256)))
}

export async function createLocalAccount(name: string, email: string, password: string): Promise<LocalAccount> {
  name = name.trim()
  email = email.trim().toLowerCase()
  if (name.length < 2 || name.length > 40) throw new Error('Имя должно содержать от 2 до 40 символов.')
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Введите корректный email.')
  if (password.length < 8 || password.length > 128) throw new Error('Пароль должен содержать от 8 до 128 символов.')
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  return { id: crypto.randomUUID(), name, email, salt, passwordHash: await hashPassword(password, salt), favorites: [], ratings: {} }
}

export function ratingSummary(library: LocalLibrary, filmId: string) {
  const ratings = library.accounts.map(account => account.ratings[filmId]).filter((value): value is number => Number.isInteger(value) && value >= 1 && value <= 10)
  return { count: ratings.length, average: ratings.length ? ratings.reduce((sum, value) => sum + value, 0) / ratings.length : null }
}
