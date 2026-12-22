import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// The Week 9 manifest, now written as JavaScript. The plugin turns it into
// dist/manifest.webmanifest and adds the <link rel="manifest"> to index.html.
// Exported so src/__tests__/manifest.test.js can check it.
export const manifest = {
  id: '/',
  name: 'CampusEats',
  short_name: 'CampusEats',
  description: 'Order food from campus vendors and collect it when it is ready.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#f7f8fa',
  theme_color: '#00685e',
  icons: [
    { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }, // TODO 1
  ],
  shortcuts: [
    {
      name: 'My orders',
      short_name: 'Orders',
      description: 'See your orders and their status',
      url: '/orders',
      icons: [{ src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
    },
    {
      name: 'My favourites',
      short_name: 'Favourites',
      description: 'Open the menu items you saved as favourites',
      url: '/favourites',
      icons: [{ src: '/icons/shortcut-favourites-96x96.png', sizes: '96x96', type: 'image/png' }],
    },
  ],
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Lab 10: Workbox writes dist/sw.js and the manifest from this config.
    VitePWA({
      registerType: 'prompt', // a new version waits for the user's Reload (B4)
      manifest,
      workbox: {
        // Precache every built file, including the lazy pages (Dashboard, Admin).
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        // Any page URL (/vendor/abc, /orders) opens offline from index.html...
        navigateFallback: '/index.html',
        // ...except /__/auth/ (Firebase Hosting): Google sign-in needs the network.
        navigateFallbackDenylist: [/^\/__\//], // TODO 2
        // Each urlPattern is copied into sw.js as text: write it in full.
        runtimeCaching: [
          {
            // Menu photos: links to other sites, and a photo rarely changes.
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 }, // TODO 3: 30 days
              // 0 = an image from another site (an "opaque" response)
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
  },
})
