// Fonctionnement hors ligne : tous les fichiers sont mis en cache à l'installation.
// À chaque nouvelle version publiée, augmenter NUMERO (version mineure : 1.0 → 1.1 → 1.2…).
// C'est ce numéro qui s'affiche dans Réglages. Les données personnelles (localStorage)
// ne sont jamais touchées par une mise à jour.
const NUMERO = '1.17';
const VERSION = 'assistant-' + NUMERO;   // nom du cache
const FICHIERS = [
  './', 'index.html', 'css/app.css', 'js/donnees.js', 'js/corps.js', 'js/app.js',
  'js/mots.js', 'data/mots-fr.txt', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png',
];

self.addEventListener('install', e => {
  // cache: 'reload' : toujours prendre les fichiers sur le serveur, jamais une ancienne copie du navigateur
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(cles => Promise.all(cles.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Réponse immédiate depuis le cache, puis mise à jour du cache en arrière-plan
  // (la nouvelle version s'affiche au lancement suivant).
  e.respondWith(caches.open(VERSION).then(async cache => {
    const enCache = await cache.match(e.request, { ignoreSearch: true });
    const reseau = fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) cache.put(e.request, r.clone());
      return r;
    }).catch(() => enCache);
    if (enCache) { e.waitUntil(reseau); return enCache; }
    return reseau;
  }));
});
