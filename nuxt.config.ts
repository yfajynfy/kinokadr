import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const sitesBuild = process.env.KINOKADR_SITES === '1'

export default defineNuxtConfig({
  ssr: true,
  nitro: sitesBuild
    ? { preset: 'cloudflare_module', output: { dir: 'dist' }, serveStatic: 'inline' }
    : { noExternals: true },
  hooks: {
    'vite:extendConfig'(config) {
      if (process.platform === 'win32' && config.build?.outDir) {
        mkdirSync(join(config.build.outDir, '_nuxt'), { recursive: true })
        config.build.emptyOutDir = false
      }
    }
  },
  devtools: { enabled: false },
  compatibilityDate: '2025-07-15',
  runtimeConfig: { public: { siteUrl: '' } },
  css: ['~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      titleTemplate: '%s · Кинокадр',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [{ name: 'theme-color', content: '#141311' }]
    }
  }
})



