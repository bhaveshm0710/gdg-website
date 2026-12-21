/* GDG VIT Pune service worker: makes the site installable and keeps it opening on bad Wi-Fi.
   Pages always come from the network first, so nobody sees an old version while online. */
const CACHE = 'gdg-v1'
const SHELL = ['/', '/arcade', '/icons/icon-192.png', '/gdg.png']

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
			.then(() => self.skipWaiting()),
	)
})

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((key) => key.startsWith('gdg-') && key !== CACHE)
						.map((key) => caches.delete(key)),
				),
			)
			.then(() => self.clients.claim()),
	)
})

self.addEventListener('fetch', (event) => {
	const { request } = event
	const url = new URL(request.url)
	if (request.method !== 'GET' || url.origin !== location.origin) return
	if (url.pathname.startsWith('/api/')) return
	// videos are streamed in pieces; the browser handles those best by itself
	if (request.headers.has('range') || url.pathname.endsWith('.mp4')) return

	const save = (response) => {
		if (response.ok && response.type === 'basic') {
			const copy = response.clone()
			event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)))
		}
		return response
	}

	if (request.mode === 'navigate') {
		event.respondWith(
			fetch(request)
				.then(save)
				.catch(async () => (await caches.match(request)) || caches.match('/')),
		)
		return
	}

	// these file names change whenever their content does, so a saved copy is always right
	if (url.pathname.startsWith('/_next/static/')) {
		event.respondWith(
			caches.match(request).then((hit) => hit || fetch(request).then(save)),
		)
	}
})
