/* eslint-disable */
// Service worker for the JAMB 300 PWA. Caches the app shell and lazily
// caches same-origin assets as they are visited.
const CACHE_NAME = 'jamb-prep-ai-v2'
const CORE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_URLS)).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('jamb-prep-ai-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Only the app shell is cached for navigation. The SPA supports client-side
  // routes if added later, so fall back to the shell for navigations.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            return caches
              .open(CACHE_NAME)
              .then((cache) => cache.put('/index.html', response.clone()))
              .then(() => response)
          }
          return response
        })
        .catch(async () => {
          const cached = await caches.match('/index.html')
          return cached || Response.error()
        })
    )
    return
  }

  event.respondWith(
    caches
      .match(request, { ignoreSearch: true })
      .then(async (cachedResponse) => {
        if (cachedResponse && (cachedResponse.ok || cachedResponse.type === 'opaque')) {
          return cachedResponse
        }

        try {
          const networkResponse = await fetch(request)
          if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME)
            cache.put(request, networkResponse.clone())
          }
          return networkResponse
        } catch (error) {
          return cachedResponse || Response.error()
        }
      })
  )
})
