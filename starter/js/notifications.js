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
 *    Requires a push server with VAPID keys (advanced setup)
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
  // TODO: Check if the browser supports notifications ('Notification' in window)
  //       If not supported, return Promise.resolve('denied')

  // TODO: Check if permission is already granted (Notification.permission === 'granted')
  //       If so, return Promise.resolve('granted')

  // TODO: Otherwise, call Notification.requestPermission() and return its Promise
  //       Hint: it resolves with the permission string ('granted', 'denied', or 'default')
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
  // TODO: Build a settings object by merging these defaults with options:
  //   icon:              '/icons/icon-192.png'
  //   badge:             '/icons/icon-192.png'
  //   tag:               'office-forms'
  //   requireInteraction: false
  //   body:               body  (add this to settings too)
  //   Hint: Use Object.assign({}, defaults, options) to merge

  // TODO: If Notification.permission !== 'granted', log a warning and return early

  // TODO: If navigator.serviceWorker.controller exists, use the service worker
  //       to show the notification:
  //         navigator.serviceWorker.ready.then(registration =>
  //           registration.showNotification(title, settings))
  //       Otherwise, fall back to: new Notification(title, settings)
}

// ─────────────────────────────────────────────────────────────
// scheduleNotification(title, body, delayMs)
// Shows a notification after a delay (like a reminder).
//
// NOTE: Uses setTimeout — only works while the app is open.
//
// Parameters:
//   title   — notification title
//   body    — notification body text
//   delayMs — how many milliseconds to wait (e.g. 3000 = 3 seconds)
// ─────────────────────────────────────────────────────────────
function scheduleNotification(title, body, delayMs) {
  // TODO: Use setTimeout to call showNotification() after delayMs
  //       Pass a unique tag: { tag: 'scheduled-' + Date.now() }
}

// ─────────────────────────────────────────────────────────────
// isNotificationSupported()
// Returns true if this browser supports notifications.
// ─────────────────────────────────────────────────────────────
function isNotificationSupported() {
  // TODO: Return true if 'Notification' exists in the window object
}

// ─────────────────────────────────────────────────────────────
// getNotificationStatus()
// Returns the current permission status as a string:
//   'granted'     — user allowed notifications
//   'denied'      — user blocked notifications
//   'default'     — user hasn't decided yet
//   'unsupported' — browser doesn't support notifications
// ─────────────────────────────────────────────────────────────
function getNotificationStatus() {
  // TODO: If notifications aren't supported, return 'unsupported'
  // TODO: Otherwise, return Notification.permission
}
