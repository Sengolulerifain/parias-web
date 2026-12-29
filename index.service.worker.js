// Garde le jeu sur le téléphone : il s'ouvre sans réseau, et une nouvelle version remplace l'ancienne au lancement suivant.
// VERSION est rempli par outils/exporter_web.sh.
const VERSION = '8f9f354d6455';
const JEU = 'parias-' + VERSION;
const MUSIQUE = 'parias-musique-732d3d17fdf4';
const FICHIERS = ['./', 'index.html', 'index.js', 'index.wasm', 'index.pck', 'index.audio.worklet.js', 'index.audio.position.worklet.js',
	'index.icon.png', 'index.180x180.png', 'index.apple-touch-icon.png', 'index.manifest.json', 'musique/liste.json'];

self.addEventListener('install', (e) => {
	e.waitUntil(caches.open(JEU).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
	e.waitUntil(caches.keys().then((noms) => Promise.all(noms.filter((n) => n.startsWith('parias-') && n !== JEU && n !== MUSIQUE).map((n) => caches.delete(n))))
		.then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
	const url = new URL(e.request.url);
	if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
	const musique = url.pathname.endsWith('.ogg');
	e.respondWith(caches.open(musique ? MUSIQUE : JEU).then(async (cache) => {
		const garde = await cache.match(e.request, { ignoreSearch: true });
		if (garde) return garde;
		const recu = await fetch(e.request);
		if (musique && recu.status === 200) cache.put(e.request, recu.clone()).catch(() => {});
		return recu;
	}));
});
