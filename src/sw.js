const prefix = 'pocket-tidy-' + self.registration.scope + '-'
const release = self.release
const version = prefix + release
const files = self.files
const pages = ['', 'index.html', 'play.html'].map((path) => new URL(path, self.registration.scope).href)
const assets = new Set(files.map((path) => new URL(path, self.registration.scope).href))
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(prefix) && k !== version).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url)
  if (e.request.mode === 'navigate' && pages.includes(url.origin + url.pathname)) {
    // Check for a new release on launch. Keep the last complete game for offline use.
    e.respondWith(
      (async () => {
        try {
          const response = await fetch(e.request, { cache: 'no-store' })
          if (response.ok) return response
        } catch {}
        const cache = await caches.open(version)
        return (
          (await cache.match(files.find((path) => path.endsWith('/index.html')))) || Response.error()
        )
      })(),
    )
    return
  }
  if (!assets.has(url.href)) return
  e.respondWith(
    caches
      .open(version)
      .then((cache) => cache.match(e.request))
      .then(async (hit) => {
        if (!hit) return fetch(e.request)
        // Mobile Safari requests portions of audio files even during offline playback.
        const range = e.request.headers.get('range')
        if (!range || !url.pathname.endsWith('.mp3')) return hit
        const match = /^bytes=(\d*)-(\d*)$/i.exec(range)
        if (!match) return hit
        const file = await hit.blob()
        const start = match[1] ? Number(match[1]) : Math.max(0, file.size - Number(match[2]))
        const end = match[1] && match[2] ? Math.min(file.size - 1, Number(match[2])) : file.size - 1
        if (start > end)
          return new Response(null, {
            status: 416,
            headers: { 'Content-Range': 'bytes */' + file.size },
          })
        return new Response(file.slice(start, end + 1), {
          status: 206,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Length': String(end - start + 1),
            'Accept-Ranges': 'bytes',
            'Content-Range': 'bytes ' + start + '-' + end + '/' + file.size,
          },
        })
      }),
  )
})
