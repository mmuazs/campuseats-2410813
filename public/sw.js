// CampusEats service worker (Week 9), written by hand.
// Lifecycle: register (src/registerSW.js) -> install -> activate -> fetch.
// Change CACHE to a new version name whenever this file changes, so activate
// can throw the old cache away.

const CACHE = 'campuseats-v1'

// The static part of the app shell: files that keep the same name every build.
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/pwa-192x192.png',
  '/icons/pwa-512x512.png',
  '/icons/maskable-512x512.png',
  '/icons/apple-touch-icon-180x180.png',
]

// 1. INSTALL: save the app shell.
self.addEventListener('install', (event) => {
  console.log('[SW] install', CACHE)
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(SHELL)

      // Vite gives JS and CSS hashed names (e.g. /assets/index-a1b2c3.js) that
      // change every build, so we cannot list them above. index.html links to
      // them, so read it and cache every /assets/... file it mentions.
      const response = await fetch('/index.html', { cache: 'no-cache' })
      const html = await response.text()
      const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
      console.log('[SW] caching hashed assets', assets)
      await cache.addAll(assets)
    })(),
  )
})

// 2. ACTIVATE: this version takes over. Delete caches from older versions,
// then control pages that are already open (without waiting for a reload).
self.addEventListener('activate', (event) => {
  console.log('[SW] activate', CACHE)
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      await self.clients.claim()
    })(),
  )
})

// 3. FETCH: every request from the page passes through here.
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Leave these to the browser (no respondWith = normal network request):
  if (request.method !== 'GET') return // writes must reach the server
  if (url.origin !== self.location.origin) return // Firebase Auth, Firestore, Storage, Google APIs
  if (url.pathname.startsWith('/__/')) return // Firebase Hosting reserved URLs (auth handler, init.js)

  // Pages (/, /orders, /vendor/abc...): network first so a new deploy shows up,
  // and when offline fall back to the cached index.html. It is a single-page
  // app, so the same index.html can render every route.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html', { ignoreVary: true })),
    )
    return
  }

  // Other files (JS, CSS, icons, lazy-loaded pages): cache first, then the
  // network, keeping a copy for next time.
  // ignoreVary: some servers send "Vary: Origin", which would stop the cached copy matching.
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })
    }),
  )
})
