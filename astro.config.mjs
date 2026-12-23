import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://blog.jeremyjone.com',
  trailingSlash: 'always',
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [vue(), sitemap({ filter: (url) => !url.endsWith('/404/') })],
  markdown: { shikiConfig: { theme: 'github-dark' } },
})
