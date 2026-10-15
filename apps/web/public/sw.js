/*
 * Service worker di DenQr: volutamente minimo.
 *
 * Non mette in cache le pagine né i file del sito: dopo ogni pubblicazione si
 * vede sempre la versione nuova, senza rischio di un sito vecchio bloccato
 * nel telefono. Fa una cosa sola: se si apre una pagina senza rete, al posto
 * dell'errore del browser mostra `/offline.html` (con un pulsante Riprova).
 *
 * Per cambiarlo: aggiornare CACHE (es. offline-v2) così il vecchio si toglie.
 */
const CACHE = 'denqr-offline-v1';
const FILE_OFFLINE = ['/offline.html', '/icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE_OFFLINE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomi) => Promise.all(nomi.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Solo l'apertura di una pagina del sito; tutto il resto va in rete come sempre.
  if (req.mode !== 'navigate' || req.method !== 'GET') return;
  event.respondWith(fetch(req).catch(() => caches.match('/offline.html')));
});
