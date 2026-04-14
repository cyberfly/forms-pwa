/**
 * Service Worker — sw.js
 *
 * Think of this file as a "middleman" that sits between
 * your browser and the internet. It can:
 *   1. Cache files so the app works offline
 *   2. Serve cached files when there is no internet
 *   3. Receive push notifications from a server
 *
 * PHP analogy: This is like a session handler —
 * it runs quietly in the background and intercepts requests.
 */

// ─── Cache Name ────────────────────────────────────────────────────────────────
// Change the version number any time you update your files.
// The old cache will be deleted automatically.
const CACHE_NAME = 'office-forms-v1';

// ─── Files To Cache ─────────────────────────────────────────────────────────────
// List every file the app needs to work offline.
const FILES_TO_CACHE = [
  '/index.html',
  '/form-leave.html',
  '/form-maintenance.html',
  '/css/style.css',
  '/js/app.js',
  '/js/storage.js',
  '/js/notifications.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

// ─── Install Event ──────────────────────────────────────────────────────────────
// Fires the FIRST TIME the service worker is installed.
// We use this moment to cache all our app files.
self.addEventListener('install', function (event) {
  console.log('[SW] Installing...');

  // TODO: Use event.waitUntil() to delay install until caching is done
  //       Inside: call caches.open(CACHE_NAME) — returns a Promise
  //       In .then(cache): call cache.addAll(FILES_TO_CACHE) to cache all files

  // Skip the "waiting" phase — activate immediately
  self.skipWaiting();
});

// ─── Activate Event ─────────────────────────────────────────────────────────────
// Fires after install. Used to clean up OLD caches from previous versions.
self.addEventListener('activate', function (event) {
  console.log('[SW] Activating...');

  // TODO: Use event.waitUntil() to delay activation until cleanup is done
  //       Inside: call caches.keys() — returns a Promise with all cache names
  //       In .then(cacheNames): use Promise.all() + cacheNames.map() to loop
  //       For each name: if name !== CACHE_NAME, call caches.delete(name)

  // Take control of all open tabs immediately
  self.clients.claim();
});

// ─── Fetch Event ────────────────────────────────────────────────────────────────
// Fires every time the browser requests a file (HTML, CSS, image, etc.)
// Strategy: Cache First — serve from cache, fall back to network.
self.addEventListener('fetch', function (event) {
  // TODO: Call event.respondWith() with a Promise that:
  //   1. Calls caches.match(event.request) to look for a cached response
  //   2. In .then(cachedResponse):
  //      - If cachedResponse exists, return it (works offline!)
  //      - Otherwise, return fetch(event.request) to get it from the network
});

// ─── Push Event ─────────────────────────────────────────────────────────────────
// Fires when a push message arrives from a push server.
// This handler is ready — you just need to connect a server later.
self.addEventListener('push', function (event) {
  console.log('[SW] Push message received');

  // Try to get JSON data from the push message
  var data = { title: 'Office Forms', body: 'You have a new update.' };
  if (event.data) {
    data = event.data.json();
  }

  // Show the notification
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body:  data.body,
      icon:  '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag:   'office-forms-push'
    })
  );
});

// ─── Notification Click Event ───────────────────────────────────────────────────
// Fires when the user clicks on a notification.
self.addEventListener('notificationclick', function (event) {
  console.log('[SW] Notification clicked');

  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (windowClients) {
        for (var i = 0; i < windowClients.length; i++) {
          var client = windowClients[i];
          if (client.url.includes('index.html') && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('/index.html');
        }
      })
  );
});
