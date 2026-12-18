// One-time migration worker: unregister the previous PWA worker and remove its caches.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys()
    await Promise.all(cacheNames
      .filter((name) => /^(workbox-(precache|runtime)-|textradeos-static-assets)/.test(name))
      .map((name) => caches.delete(name)))

    await self.registration.unregister()
    const clients = await self.clients.matchAll({ type: 'window' })
    await self.clients.claim()
    await Promise.allSettled(clients.map((client) => client.navigate(client.url)))
  })())
})
