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
  console.log('[SW] Installing and caching app files...');

  // event.waitUntil() tells the browser:
  // "Don't finish installing until this promise resolves."
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      console.log('[SW] Caching files');
      return cache.addAll(FILES_TO_CACHE);
    })
  );

  // Skip the "waiting" phase — activate immediately.
  self.skipWaiting();
});

// ─── Activate Event ─────────────────────────────────────────────────────────────
// Fires after install. Used to clean up OLD caches from previous versions.
self.addEventListener('activate', function (event) {
  console.log('[SW] Activating new service worker...');

  event.waitUntil(
    // Get a list of all existing cache names
    caches.keys().then(function (cacheNames) {
      return Promise.all(
        cacheNames.map(function (name) {
          // Delete any cache that doesn't match our current version
          if (name !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          }
        })
      );
    })
  );

  // Take control of all open tabs immediately
  self.clients.claim();
});

// ─── Fetch Event ────────────────────────────────────────────────────────────────
// Fires every time the browser requests a file (HTML, CSS, image, etc.)
// Strategy used: Cache First — serve from cache, fall back to network.
self.addEventListener('fetch', function (event) {
  event.respondWith(
    caches.match(event.request).then(function (cachedResponse) {
      // If we have a cached version, return it (works offline)
      if (cachedResponse) {
        return cachedResponse;
      }
      // Otherwise, fetch from the network (requires internet)
      return fetch(event.request);
    })
  );
});

// ─── Push Event ─────────────────────────────────────────────────────────────────
// Fires when a push message arrives from a push server.
// NOTE: For a real push server, you need Web Push + VAPID keys.
// This handler is ready — you just need to connect a server later.
self.addEventListener('push', function (event) {
  console.log('[SW] Push message received');

  // Try to get JSON data from the push message
  let data = { title: 'Office Forms', body: 'You have a new update.' };
  if (event.data) {
    data = event.data.json();
  }

  // Show the notification
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'office-forms-push'  // Prevents duplicate notifications
    })
  );
});

// ─── Notification Click Event ───────────────────────────────────────────────────
// Fires when the user clicks on a notification.
self.addEventListener('notificationclick', function (event) {
  console.log('[SW] Notification clicked');

  // Close the notification panel
  event.notification.close();

  // Open (or focus) the app window
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (windowClients) {
        // If app is already open, focus it
        for (let client of windowClients) {
          if (client.url.includes('index.html') && 'focus' in client) {
            return client.focus();
          }
        }
        // Otherwise, open a new tab
        if (clients.openWindow) {
          return clients.openWindow('/index.html');
        }
      })
  );
});
