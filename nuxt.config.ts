import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()]
  },

  nitro: {
    preset: 'vercel'
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'vi'
      },
      title: 'MomentDrop — Chia sẻ khoảnh khắc tức thì',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#09090b' }
      ]
    }
  },

  typescript: {
    strict: true
  }
})
