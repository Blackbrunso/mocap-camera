// Keeps the app usable without internet. The networks are kept by the app itself (src/lib/nets.ts).
// Also cuts the page off from other websites, which browsers ask for before they allow several threads.
// The two lines below are filled in by tools/build_mobile.mjs.
const VERSION = 'ec851f4c'
const FILES = ["./","assets/calc-56e93ae9.wasm","assets/engine-CeVj-BdV.js","assets/engine-worker-C5e6kmSC.js","assets/index-BVxS-MiF.js","assets/index-UDb21A4L.css","assets/ort.wasm.bundle.min-Chhgiksd.js","assets/ort.wasm.bundle.min-z5jL39zt.js","assets/ort.webgpu.bundle.min-C0LOgEs6.js","assets/ort.webgpu.bundle.min-MC5HaHTW.js","assets/rolldown-runtime-I1t7kcUN.js","icon.png","index.html","manifest.webmanifest"]
const NAME = `app-${VERSION}`

self.addEventListener('install', (e) => e.waitUntil((async () => {
  await (await caches.open(NAME)).addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))
  await self.skipWaiting()
})()))
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('app-') && n !== NAME) await caches.delete(n)
  await self.clients.claim()
})()))

const apart = (r) => {
  const headers = new Headers(r.headers)
  headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  headers.set('Cross-Origin-Embedder-Policy', 'require-corp')
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers })
}
self.addEventListener('fetch', (e) => {
  const url = e.request.url
  if (e.request.method !== 'GET' || !url.startsWith(self.registration.scope) || url.includes('/models/')) return
  e.respondWith((async () => {
    const cache = await caches.open(NAME)
    const kept = await cache.match(e.request, { ignoreSearch: true })
    // files with a fingerprint in their name never change
    if (kept && url.includes('/assets/')) return apart(kept)
    try {
      const r = await fetch(e.request)
      return r.ok || !kept ? apart(r) : apart(kept)
    } catch (x) {
      if (kept) return apart(kept)
      throw x
    }
  })())
})
