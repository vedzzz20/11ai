'use strict';

// Cache only files that are guaranteed to be inside this ZIP.
// sync-config.js is supplied separately by the user and must never make
// service-worker installation fail if it is temporarily unavailable.
const CACHE_NAME = 'kitten-ai-quest-rebuild-v1';
const CORE_FILES = [
  './',
  './index.html',
  './styles.css',
  './content.js',
  './sync.js',
  './app.js',
  './manifest.webmanifest',
  './icon.svg',
  './preview.svg'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE_FILES);
    // The separate user config is optional, but cache it when it exists so
    // an offline reload can still initialise the queued sync bridge.
    try { await cache.add('./sync-config.js'); } catch (_) { /* optional file */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sync-config.js')) {
    // Prefer the current config; fall back to the last successful copy offline.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(event.request);
        if (response && response.ok) await cache.put(event.request, response.clone());
        return response;
      } catch (_) {
        return (await cache.match(event.request)) || new Response('', { status: 200, headers: { 'Content-Type': 'application/javascript' } });
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response && response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      const fallback = await cache.match('./index.html');
      if (fallback && event.request.mode === 'navigate') return fallback;
      throw error;
    }
  })());
});
