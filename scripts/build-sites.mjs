import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'

mkdirSync('.nuxt/dist/client/_nuxt', { recursive: true })
mkdirSync('.nuxt/dist/server/_nuxt', { recursive: true })
const build = spawnSync(process.execPath, ['node_modules/nuxt/bin/nuxt.mjs', 'build'], {
  env: { ...process.env, KINOKADR_SITES: '1' },
  stdio: 'inherit'
})

if (build.error) throw build.error
if (build.status !== 0) process.exit(build.status ?? 1)
copyFileSync('dist/server/index.mjs', 'dist/server/index.js')


