import { mkdir, readFile, writeFile } from 'node:fs/promises'

const source = await readFile(new URL('../server/data/cast.ts', import.meta.url), 'utf8')
const entries = [...source.matchAll(/^  \['([^']+)', '[^']+', '[^']+', '[^']+', '([^']+)'\],?$/gm)].map(([, id, page]) => ({ id, page }))
const extra = JSON.parse(await readFile(new URL('../server/data/additional-cast.json', import.meta.url), 'utf8'))
entries.push(...extra.actors.map(([id, , , , page]) => ({ id, page })))
const destination = new URL('../public/people/', import.meta.url)
await mkdir(destination, { recursive: true })
const outputFile = new URL('../server/data/people-photos.json', import.meta.url)
const photos = JSON.parse(await readFile(outputFile, 'utf8'))
const plain = html => String(html ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim()

async function get(url, json = true) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'KinokadrCatalogue/1.0 (local film catalogue; portrait attribution)' }, signal: AbortSignal.timeout(25000) })
      if (response.status === 429) { await new Promise(resolve => setTimeout(resolve, Math.min(15000, (Number(response.headers.get('retry-after')) || (attempt + 1) * 3) * 1000))); throw new Error('HTTP 429 at ' + new URL(url).hostname) }
      if (!response.ok) throw new Error('HTTP ' + response.status + ' at ' + new URL(url).hostname)
      return json ? await response.json() : response
    } catch (error) { if (attempt === 4) throw error }
  }
}

for (const { id, page } of entries) {
  if (photos[id]) continue
  await new Promise(resolve => setTimeout(resolve, 600))
  try {
    const summary = await get('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(page))
    if (!summary.thumbnail?.source) throw new Error('Portrait missing')
    const response = await get(summary.thumbnail.source, false)
    const ext = response.headers.get('content-type')?.includes('png') ? 'png' : response.headers.get('content-type')?.includes('webp') ? 'webp' : 'jpg'
    const filename = decodeURIComponent(new URL(summary.thumbnail.source).pathname.split('/').at(-2))
    const metadata = await get('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', prop: 'imageinfo', iiprop: 'extmetadata', titles: 'File:' + filename }))
    const info = Object.values(metadata.query.pages)[0].imageinfo?.[0]?.extmetadata
    if (!info?.LicenseShortName) throw new Error('Photo license missing')
    await writeFile(new URL(id + '.' + ext, destination), new Uint8Array(await response.arrayBuffer()))
    photos[id] = { photo: '/people/' + id + '.' + ext, photoSource: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(filename), photoAuthor: plain(info.Artist?.value), photoLicense: plain(info.LicenseShortName.value), photoLicenseUrl: info.LicenseUrl?.value }
    await writeFile(outputFile, JSON.stringify(photos, null, 2) + '\n')
    console.log(id + ': saved')
  } catch (error) { console.error(id + ': ' + error.message) }
}
if (Object.keys(photos).length !== entries.length) process.exitCode = 1
