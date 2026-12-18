import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLocalAccount, emptyLibrary, hashPassword, parseLibrary, ratingSummary } from '../utils/localLibrary.ts'

test('accounts survive serialization, normalize email and never store a plain password', async () => {
  const account = await createLocalAccount('  Киноман  ', '  FILM@example.test ', 'a-test-password')
  assert.equal(account.name, 'Киноман')
  assert.equal(account.email, 'film@example.test')
  assert.equal(await hashPassword('a-test-password', account.salt), account.passwordHash)
  assert.notEqual(await hashPassword('wrong-password', account.salt), account.passwordHash)
  const encoded = JSON.stringify({ version: 1, accounts: [account], currentUserId: account.id })
  assert.ok(!encoded.includes('a-test-password'))
  assert.equal(parseLibrary(encoded).currentUserId, account.id)
  const second = await createLocalAccount('Другой', 'other@example.test', 'a-test-password')
  assert.notEqual(second.passwordHash, account.passwordHash)
})

test('registration validates name, email and password', async () => {
  await assert.rejects(createLocalAccount('А', 'valid@example.test', 'valid-password'), /Имя/)
  await assert.rejects(createLocalAccount('Имя', 'not-an-email', 'valid-password'), /email/)
  await assert.rejects(createLocalAccount('Имя', 'valid@example.test', 'short'), /Пароль/)
})

test('corrupt or unsupported storage is rejected instead of silently resetting accounts', () => {
  assert.throws(() => parseLibrary('{broken'))
  assert.throws(() => parseLibrary('{"version":2,"accounts":[],"currentUserId":null}'))
  assert.deepEqual(parseLibrary(null), emptyLibrary())
})

test('ratings aggregate one vote per account; editing and removing a vote changes the result', async () => {
  const first = await createLocalAccount('Первый', 'first@example.test', 'valid-password')
  const second = await createLocalAccount('Второй', 'second@example.test', 'valid-password')
  first.favorites = ['interstellar']
  first.ratings.interstellar = 10
  second.ratings.interstellar = 6
  const library = parseLibrary(JSON.stringify({ version: 1, accounts: [first, second], currentUserId: second.id }))
  assert.deepEqual(ratingSummary(library, 'interstellar'), { average: 8, count: 2 })
  assert.deepEqual(library.accounts[1].favorites, [])
  library.accounts[1].ratings.interstellar = 8
  assert.deepEqual(ratingSummary(library, 'interstellar'), { average: 9, count: 2 })
  delete library.accounts[0].ratings.interstellar
  assert.deepEqual(ratingSummary(library, 'interstellar'), { average: 8, count: 1 })
  assert.deepEqual(ratingSummary(library, 'inception'), { average: null, count: 0 })
  library.accounts[1].ratings.interstellar = 11
  assert.throws(() => parseLibrary(JSON.stringify(library)))
})
