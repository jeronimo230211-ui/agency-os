/**
 * Agency OS — Service Worker
 * Estrategia: cache-first para el shell, network-only para la API
 */

const CACHE_NAME = 'agency-os-v1';
const SHELL = ['/', '/index.html', '/manifest.json', '/icon.svg'];

// ── INSTALL: precachea el shell ───────────────────────────────────────────────
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(c => c.addAll(SHELL))
  );
  self.skipWaiting();
});

// ── ACTIVATE: limpia caches viejos ───────────────────────────────────────────
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ── FETCH: red para la API, caché para el shell ───────────────────────────────
self.addEventListener('fetch', e => {
  // Llamadas a Apps Script → siempre red (datos en tiempo real)
  if (e.request.url.includes('script.google.com') ||
      e.request.url.includes('googleusercontent.com')) {
    return;
  }

  // Shell de la app → cache-first con fallback a red
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
