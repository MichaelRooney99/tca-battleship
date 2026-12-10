import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // workbox.globPatterns below already precaches every icon and favicon
      // in the build, so these two settings would only add duplicate entries
      includeAssets: [],
      includeManifestIcons: false,
      manifest: {
        // id gives the installed app a stable identity, so a future change to
        // start_url updates the existing install instead of looking like a new app
        id: '/tca-battleship/',
        name: 'Battleship Companion',
        short_name: 'Battleship',
        description: 'Track shots, sunk ships, and winners while you play the Battleship board game.',
        theme_color: '#a8501f',
        // splash screen color while the app opens: the default light theme's
        // base color instead of pure white (the manifest can't follow the theme)
        background_color: '#faf7f2',
        display: 'standalone',
        start_url: '/tca-battleship/',
        scope: '/tca-battleship/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: '/tca-battleship/index.html',
      },
    }),
  ],
  base: "/tca-battleship/",
  build: {
    outDir: "docs",
  },
})
