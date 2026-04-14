/**
 * app.js — Main Application Script
 * ─────────────────────────────────────────────────────────────
 * This file does three main jobs:
 *
 *   1. Register the Service Worker (enables offline mode)
 *   2. Handle the "Install App" banner (PWA install prompt)
 *   3. Load and display recent submissions on the home page
 *
 * Load order: storage.js → notifications.js → app.js
 * (app.js uses functions from the other two files)
 */

// ════════════════════════════════════════════════════════════
// 1. SERVICE WORKER REGISTRATION
// ════════════════════════════════════════════════════════════

/**
 * registerServiceWorker()
 * Registers sw.js so the app can work offline.
 *
 * PHP analogy: Like session_start() — call it on every page,
 * but it only creates a NEW worker once.
 */
function registerServiceWorker() {
  // TODO: Check if 'serviceWorker' is in navigator
  //       If not supported, log a warning and return

  // TODO: Call navigator.serviceWorker.register('/sw.js')
  //       It returns a Promise — handle .then() and .catch()
  //       In .then(): log the registration scope
  //       Also listen for registration.updatefound event and log it
  //       In .catch(): log the error
}

// ════════════════════════════════════════════════════════════
// 2. PWA INSTALL BANNER
// ════════════════════════════════════════════════════════════

// Stores the install prompt event so we can trigger it later
var deferredInstallPrompt = null;

/**
 * The browser fires 'beforeinstallprompt' when the app meets
 * all PWA criteria (manifest + SW + HTTPS + icons).
 *
 * We capture it to show our OWN banner instead of the browser's default.
 */
window.addEventListener('beforeinstallprompt', function (event) {
  // TODO: Call event.preventDefault() to stop the browser's own banner

  // TODO: Save the event into deferredInstallPrompt

  // TODO: Call showInstallBanner() to display our custom banner
});

/**
 * showInstallBanner() — makes the install banner visible.
 */
function showInstallBanner() {
  // TODO: Find the element with id 'install-banner'
  // TODO: Remove the 'hidden' class from it
  // TODO: Add 'has-banner' class to document.body (pushes content down)
}

/**
 * hideInstallBanner() — hides the install banner.
 */
function hideInstallBanner() {
  // TODO: Find the element with id 'install-banner'
  // TODO: Add the 'hidden' class to it
  // TODO: Remove 'has-banner' class from document.body
}

// Hook up the "Install" button
var installBtn = document.getElementById('btn-install');
if (installBtn) {
  installBtn.addEventListener('click', function () {
    // TODO: If deferredInstallPrompt is null, return early

    // TODO: Call deferredInstallPrompt.prompt() to show the native install dialog

    // TODO: After prompt(), wait for deferredInstallPrompt.userChoice (it's a Promise)
    //       In .then(result): log whether user accepted or dismissed
    //       Set deferredInstallPrompt = null (can only use once)
    //       Call hideInstallBanner()
  });
}

// "Later" dismiss button
var dismissBtn = document.getElementById('btn-dismiss');
if (dismissBtn) {
  dismissBtn.addEventListener('click', function () {
    // TODO: Call hideInstallBanner()
  });
}

// Auto-hide banner once the app is installed
window.addEventListener('appinstalled', function () {
  // TODO: Call hideInstallBanner()
});


// ════════════════════════════════════════════════════════════
// 3. NOTIFICATION PERMISSION BAR
// ════════════════════════════════════════════════════════════

/**
 * setupNotificationBar()
 * Shows the notification permission bar if permission hasn't been granted.
 */
function setupNotificationBar() {
  var bar = document.getElementById('notif-bar');
  if (!bar) return; // Not on home page — skip

  // TODO: If notifications are not supported OR already granted, hide the bar and return
  //       Hint: use isNotificationSupported() and getNotificationStatus()

  // TODO: If permission status is 'default', remove 'hidden' from the bar

  // TODO: Find the 'btn-enable-notif' button and add a click listener
  //       On click: call requestNotificationPermission()
  //       In .then(permission):
  //         If 'granted': hide the bar, call showNotification() with a success message
  //         Otherwise:   hide the bar anyway (don't be annoying)
}

// Test notification button (home page only)
var testNotifBtn = document.getElementById('btn-test-notif');
if (testNotifBtn) {
  testNotifBtn.addEventListener('click', function () {
    // TODO: If notification status is NOT 'granted':
    //         Call requestNotificationPermission()
    //         In .then(): if 'granted', call showNotification() with a demo message
    //                     else alert the user to allow notifications in browser settings
    //       If already 'granted':
    //         Directly call showNotification() with a demo message
  });
}


// ════════════════════════════════════════════════════════════
// 4. RENDER SUBMISSIONS ON HOME PAGE
// ════════════════════════════════════════════════════════════

/**
 * renderSubmissions()
 * Reads all submissions from localStorage and displays them
 * in the "My Submissions" section.
 */
function renderSubmissions() {
  var listEl = document.getElementById('submissions-list');
  if (!listEl) return; // Not on home page — skip

  // TODO: Call getAllSubmissions() from storage.js

  // TODO: If no submissions, set listEl.innerHTML to an empty state message
  //       e.g. '<p class="empty-state">No submissions yet. Fill out a form above!</p>'
  //       and return

  // TODO: Take only the first 5 submissions (most recent)
  //       Hint: use array.slice(0, 5)

  // TODO: Build an HTML string for each submission:
  //   - Use getFormLabel(submission.formType) for the title
  //   - Use formatDate(submission.submittedAt) for the date
  //   - For 'leave-application': show leaveType + startDate + endDate
  //   - For 'maintenance-request': show issueType + roomNumber
  //   Each item should look like:
  //   <div class="submission-item">
  //     <div class="submission-info">
  //       <h4>{label}</h4>
  //       <small>{detail}</small><br>
  //       <small>{dateStr}</small>
  //     </div>
  //     <span class="badge badge-pending">{submission.status}</span>
  //   </div>

  // TODO: If there are more than 5 total, append a "+N more" note

  // TODO: Set listEl.innerHTML to the built HTML string
}

// ════════════════════════════════════════════════════════════
// 5. OFFLINE / ONLINE DETECTION
// ════════════════════════════════════════════════════════════

/**
 * updateOfflineBadge()
 * Shows or hides the "Offline" badge in the header.
 */
function updateOfflineBadge() {
  var badge = document.getElementById('offline-badge');
  if (!badge) return;

  // TODO: Check navigator.onLine
  //       If online:  add class 'hidden' to badge
  //       If offline: remove class 'hidden' from badge
}

// Listen for network changes
window.addEventListener('online',  updateOfflineBadge);
window.addEventListener('offline', updateOfflineBadge);


// ════════════════════════════════════════════════════════════
// STARTUP — runs when the page loads
// ════════════════════════════════════════════════════════════

(function init() {
  registerServiceWorker();
  updateOfflineBadge();
  setupNotificationBar();
  renderSubmissions();

  console.log('[App] Initialized ✅');
})();
