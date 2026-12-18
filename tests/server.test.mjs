import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { after, before, test } from 'node:test'

let server
let baseUrl
before(async () => {
  server = spawn(process.execPath, ['.output/server/index.mjs'], {
    cwd: new URL('../', import.meta.url), env: { ...process.env, HOST: '127.0.0.1', PORT: '0', NITRO_PORT: '0' }, stdio: ['ignore', 'pipe', 'pipe']
  })
  baseUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server did not start')), 20000)
    let output = ''
    server.stdout.on('data', chunk => {
      output += chunk
      const match = output.match(/Listening on (http:\/\/[^\s]+)/)
      if (match) { clearTimeout(timer); resolve(match[1]) }
    })
    server.once('error', error => { clearTimeout(timer); reject(error) })
    server.once('exit', code => { clearTimeout(timer); reject(new Error('Server exited: ' + code)) })
  })
})
after(async () => {
  if (server && server.exitCode === null) { server.kill(); await once(server, 'exit') }
})
const get = async path => {
  const response = await fetch(new URL(path, baseUrl))
  assert.equal(response.status, 200, path)
  return response.json()
}

test('all films have cast, local portraits, actor biographies and reciprocal filmographies', async () => {
  const cards = await get('/api/films/cards')
  assert.equal(cards.length, 25)
  const people = new Map()
  for (const card of cards) {
    const film = await get('/api/films/' + card.id)
    assert.ok(film.cast.length >= 5, film.id + ' must have at least five cast members')
    assert.ok(film.people.length)
    for (const actor of film.cast) {
      assert.equal(actor.kind, 'actor')
      assert.ok(actor.role)
      assert.ok(actor.bio)
      assert.ok(actor.photo.startsWith('/people/'))
      assert.equal((await fetch(new URL(actor.photo, baseUrl))).status, 200)
      if (!people.has(actor.id)) people.set(actor.id, await get('/api/people/' + actor.id))
      const credit = people.get(actor.id).films.find(entry => entry.id === film.id)
      assert.ok(credit, actor.id + ' / ' + film.id)
      assert.ok(credit.description)
      assert.equal(credit.role, actor.role)
    }
    assert.ok(film.watch, film.id + ' must have a watch link')
    if (film.watch) {
      assert.ok(/^https:\/\/(rutube\.ru\/video\/[a-f0-9]+\/|vkvideo\.ru\/video-?\d+_\d+|www\.ivi\.ru\/watch\/\d+)$/.test(film.watch.url))
      if (film.watch.durationSeconds !== null) assert.ok(Math.abs(film.watch.durationSeconds / 60 - film.minutes) < 15)
    }
  }
  assert.ok(people.size >= 100)
})

test('SSR pages, filters, directors and missing routes work', async () => {
  for (const path of ['/', '/login', '/register', '/favorites', '/account', '/films/interstellar', '/people/mcconaughey', '/people/nolan', '/sitemap.xml']) {
    const response = await fetch(new URL(path, baseUrl))
    assert.equal(response.status, 200, path)
    assert.ok((await response.text()).length > 100)
  }
  const filtered = await get('/api/films?genre=' + encodeURIComponent('Фантастика') + '&year=2014')
  assert.deepEqual(filtered.items.map(film => film.id), ['interstellar'])
  const director = await get('/api/people/nolan')
  assert.equal(director.kind, 'director')
  assert.equal(director.films.length, 5)
  for (const path of ['/api/films/unknown', '/api/people/unknown', '/films/unknown']) assert.equal((await fetch(new URL(path, baseUrl))).status, 404)
  assert.equal((await fetch(new URL('/api/films?page=0', baseUrl))).status, 400)
})
