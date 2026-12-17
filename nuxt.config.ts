// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@pinia/nuxt',
    '@auth0/auth0-nuxt',
    'nuxt-shiki'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'dark'
  },

  ui: {
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  runtimeConfig: {
    auth0: {
      domain: '',
      clientId: '',
      clientSecret: '',
      sessionSecret: '',
      appBaseUrl: '',
      audience: ''
    },
    supabase: {
      url: '',
      serviceRoleKey: ''
    },
    public: {
      anonymousSessions: {
        domain: '',
        clientId: '',
        audience: ''
      }
    }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  shiki: {
    bundledThemes: ['github-light', 'github-dark'],
    highlightOptions: {
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      }
    }
  }
})
