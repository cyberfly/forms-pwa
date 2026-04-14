/**
 * notifications.js — Notification Helper
 * ─────────────────────────────────────────────────────────────
 * Handles requesting notification permissions and showing
 * both local and service-worker notifications.
 *
 * Two types of notifications:
 *
 * 1. Local Notifications  — triggered by THIS app (e.g., on form submit)
 *    Created via: registration.showNotification() or new Notification()
 *    Works even when the app is in a tab (not closed)
 *
 * 2. Push Notifications   — sent from a remote SERVER
 *    The server sends a message → service worker receives it → shows notification
 *    Requires a push server with VAPID keys (see TUTORIAL.md for setup)
 *    The service worker handler in sw.js is already ready for this!
 *
 * For this project, we use local notifications (no server needed).
 */

// ─────────────────────────────────────────────────────────────
// requestNotificationPermission()
// Asks the user to allow notifications.
// Must be called in response to a user gesture (button click).
//
// Returns a Promise that resolves with 'granted', 'denied', or 'default'.
// ─────────────────────────────────────────────────────────────
function requestNotificationPermission() {
  // First check if the browser supports notifications at all
  if (!('Notification' in window)) {
    console.warn('[Notif] This browser does not support notifications.');
    return Promise.resolve('denied');
  }

  // If permission was already granted, no need to ask again
  if (Notification.permission === 'granted') {
    return Promise.resolve('granted');
  }

  // Ask the user for permission
  // This shows the browser's permission popup
  return Notification.requestPermission().then(function (permission) {
    console.log('[Notif] Permission:', permission);
    return permission;
  });
}

// ─────────────────────────────────────────────────────────────
// showNotification(title, body, options)
// Shows a notification. Prefers service worker notifications
// (they appear in the OS notification tray) over basic ones.
//
// Parameters:
//   title   — the bold heading text (required)
//   body    — the description text below the title (required)
//   options — extra settings object (optional)
// ─────────────────────────────────────────────────────────────
function showNotification(title, body, options) {
  // Default options merged with any passed in
  var settings = Object.assign({
    icon:  '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag:   'office-forms',   // Prevents duplicate notifications with same tag
    requireInteraction: false
  }, options);

  settings.body = body;

  // If notifications aren't allowed, just log to console and stop
  if (Notification.permission !== 'granted') {
    console.log('[Notif] Not shown (no permission):', title, body);
    return;
  }

  // Prefer using the service worker to show the notification.
  // SW notifications appear in the OS notification tray (even outside the browser).
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.ready.then(function (registration) {
      registration.showNotification(title, settings);
    });
  } else {
    // Fallback: use the basic Notification API
    // These only appear while the page is open (no SW needed)
    new Notification(title, settings);
  }
}

// ─────────────────────────────────────────────────────────────
// scheduleNotification(title, body, delayMs)
// Shows a notification after a delay (like a reminder).
//
// NOTE: This uses setTimeout — it only works while the app is
// open in the browser. For true scheduled push notifications,
// you need a backend server (see TUTORIAL.md).
//
// Parameters:
//   title   — notification title
//   body    — notification body text
//   delayMs — how many milliseconds to wait (1000 = 1 second)
// ─────────────────────────────────────────────────────────────
function scheduleNotification(title, body, delayMs) {
  console.log('[Notif] Scheduled in', delayMs, 'ms:', title);

  setTimeout(function () {
    showNotification(title, body, { tag: 'scheduled-' + Date.now() });
  }, delayMs);
}

// ─────────────────────────────────────────────────────────────
// isNotificationSupported()
// Returns true if this browser supports notifications.
// ─────────────────────────────────────────────────────────────
function isNotificationSupported() {
  return 'Notification' in window;
}

// ─────────────────────────────────────────────────────────────
// getNotificationStatus()
// Returns the current permission status as a string:
//   'granted'  — user allowed notifications
//   'denied'   — user blocked notifications
//   'default'  — user hasn't decided yet
// ─────────────────────────────────────────────────────────────
function getNotificationStatus() {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}
