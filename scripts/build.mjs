import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'

mkdirSync('.nuxt/dist/client/_nuxt', { recursive: true })
mkdirSync('.nuxt/dist/server/_nuxt', { recursive: true })
const build = spawnSync(process.execPath, ['node_modules/nuxt/bin/nuxt.mjs', 'build'], { stdio: 'inherit' })
if (build.error) throw build.error
process.exit(build.status ?? 1)


