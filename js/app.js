/**
 * app.js — Main Application Script
 * ─────────────────────────────────────────────────────────────
 * This file does three main jobs:
 *
 *   1. Register the Service Worker (enables offline mode + push notifications)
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
 * Registers sw.js as the service worker for this page.
 *
 * The service worker must be registered on EVERY page load.
 * Once registered, it persists in the browser until explicitly removed.
 *
 * PHP analogy: This is like session_start() — you call it
 * at the top of every page, but it only starts a NEW session once.
 */
function registerServiceWorker() {
  // Check if the browser supports service workers
  // Older browsers and some private modes may not support this
  if (!('serviceWorker' in navigator)) {
    console.warn('[App] Service Workers are not supported in this browser.');
    return;
  }

  // navigator.serviceWorker.register() returns a Promise
  navigator.serviceWorker.register('/sw.js')
    .then(function (registration) {
      console.log('[App] Service Worker registered:', registration.scope);

      // Listen for updates to the service worker
      // (when you change sw.js and the user revisits)
      registration.addEventListener('updatefound', function () {
        console.log('[App] New Service Worker being installed...');
      });
    })
    .catch(function (error) {
      console.error('[App] Service Worker registration failed:', error);
    });
}

// ════════════════════════════════════════════════════════════
// 2. PWA INSTALL BANNER
// ════════════════════════════════════════════════════════════

// Store the install prompt event so we can trigger it later
var deferredInstallPrompt = null;

/**
 * The browser fires 'beforeinstallprompt' when all PWA criteria are met:
 *   ✅ Has a manifest.json
 *   ✅ Has a service worker
 *   ✅ Served over HTTPS (or localhost)
 *   ✅ Has icons of the right sizes
 *
 * We CAPTURE this event (prevent the browser's default banner)
 * and show our own custom banner instead.
 */
window.addEventListener('beforeinstallprompt', function (event) {
  console.log('[App] beforeinstallprompt event fired — app can be installed');

  // Prevent Chrome from showing its own mini banner automatically
  event.preventDefault();

  // Save the event so we can use it when the user clicks "Install"
  deferredInstallPrompt = event;

  // Show our custom install banner
  showInstallBanner();
});

/**
 * showInstallBanner()
 * Makes the install banner visible at the top of the page.
 */
function showInstallBanner() {
  var banner = document.getElementById('install-banner');
  if (!banner) return; // Not on home page? Skip.

  banner.classList.remove('hidden');
  document.body.classList.add('has-banner'); // Push content down
}

/**
 * hideInstallBanner()
 * Hides the install banner.
 */
function hideInstallBanner() {
  var banner = document.getElementById('install-banner');
  if (!banner) return;

  banner.classList.add('hidden');
  document.body.classList.remove('has-banner');
}

/**
 * Hook up the "Install" button to trigger the install prompt.
 * The install prompt (deferredInstallPrompt) was saved earlier.
 */
var installBtn = document.getElementById('btn-install');
if (installBtn) {
  installBtn.addEventListener('click', function () {
    if (!deferredInstallPrompt) return;

    // Show the browser's native install dialog
    deferredInstallPrompt.prompt();

    // Wait for the user to accept or dismiss
    deferredInstallPrompt.userChoice.then(function (result) {
      if (result.outcome === 'accepted') {
        console.log('[App] User accepted install');
      } else {
        console.log('[App] User dismissed install');
      }
      // We can only use the prompt once — clear it after use
      deferredInstallPrompt = null;
      hideInstallBanner();
    });
  });
}

/**
 * "Later" dismiss button — hides the banner without installing.
 */
var dismissBtn = document.getElementById('btn-dismiss');
if (dismissBtn) {
  dismissBtn.addEventListener('click', function () {
    hideInstallBanner();
  });
}

/**
 * Once the app IS installed, hide the banner automatically.
 * 'appinstalled' fires after a successful install.
 */
window.addEventListener('appinstalled', function () {
  console.log('[App] PWA installed successfully!');
  hideInstallBanner();
});


// ════════════════════════════════════════════════════════════
// 3. NOTIFICATION PERMISSION
// ════════════════════════════════════════════════════════════

/**
 * Show the notification permission bar if permission hasn't been
 * granted yet (only visible on the home page, only if supported).
 */
function setupNotificationBar() {
  var bar = document.getElementById('notif-bar');
  if (!bar) return; // Not on home page

  // Hide bar if notifications aren't supported or already granted
  if (!isNotificationSupported() || getNotificationStatus() === 'granted') {
    bar.classList.add('hidden');
    return;
  }

  // Show the bar if permission hasn't been decided
  if (getNotificationStatus() === 'default') {
    bar.classList.remove('hidden');
  }

  // "Enable" button requests permission
  var enableBtn = document.getElementById('btn-enable-notif');
  if (enableBtn) {
    enableBtn.addEventListener('click', function () {
      requestNotificationPermission().then(function (permission) {
        if (permission === 'granted') {
          bar.classList.add('hidden');
          showNotification('✅ Notifications enabled!', 'You will now receive updates on your form submissions.');
        } else {
          bar.classList.add('hidden'); // Hide anyway to not be annoying
        }
      });
    });
  }
}

/**
 * Test notification button (home page only).
 * Demonstrates how a notification looks.
 */
var testNotifBtn = document.getElementById('btn-test-notif');
if (testNotifBtn) {
  testNotifBtn.addEventListener('click', function () {
    if (getNotificationStatus() !== 'granted') {
      // Need to request permission first
      requestNotificationPermission().then(function (permission) {
        if (permission === 'granted') {
          showNotification(
            '🔔 Test Notification',
            'This is how notifications will look when your form is submitted!'
          );
        } else {
          alert('Please allow notifications in your browser settings to see this demo.');
        }
      });
    } else {
      showNotification(
        '🔔 Test Notification',
        'This is how notifications will look when your form is submitted!'
      );
    }
  });
}


// ════════════════════════════════════════════════════════════
// 4. LOAD SUBMISSIONS ON HOME PAGE
// ════════════════════════════════════════════════════════════

/**
 * renderSubmissions()
 * Reads all submissions from localStorage and displays them
 * in the "My Submissions" section on the home page.
 *
 * Only runs if the #submissions-list element exists.
 */
function renderSubmissions() {
  var listEl = document.getElementById('submissions-list');
  if (!listEl) return; // Not on home page — skip

  var submissions = getAllSubmissions(); // from storage.js

  // If no submissions yet, show the empty state message
  if (submissions.length === 0) {
    listEl.innerHTML = '<p class="empty-state">No submissions yet. Fill out a form above!</p>';
    return;
  }

  // Build HTML for each submission
  // We only show the 5 most recent to keep the home page tidy
  var recentSubmissions = submissions.slice(0, 5);

  var html = '';
  recentSubmissions.forEach(function (submission) {
    var label   = getFormLabel(submission.formType); // from storage.js
    var dateStr = formatDate(submission.submittedAt); // from storage.js

    // Pick a detail line based on form type
    var detail = '';
    if (submission.formType === 'leave-application') {
      detail = submission.data.leaveType + ' Leave — ' +
               submission.data.startDate + ' to ' + submission.data.endDate;
    } else if (submission.formType === 'maintenance-request') {
      detail = submission.data.issueType + ' at ' + submission.data.roomNumber;
    }

    html += '<div class="submission-item">' +
              '<div class="submission-info">' +
                '<h4>' + label + '</h4>' +
                '<small>' + detail + '</small><br>' +
                '<small>' + dateStr + '</small>' +
              '</div>' +
              '<span class="badge badge-pending">' + submission.status + '</span>' +
            '</div>';
  });

  // If there are more than 5, add a note
  if (submissions.length > 5) {
    html += '<p style="text-align:center; font-size:0.8rem; color:#64748b; margin-top:0.5rem;">' +
            '+ ' + (submissions.length - 5) + ' more submissions saved locally</p>';
  }

  listEl.innerHTML = html;
}

// ════════════════════════════════════════════════════════════
// 5. OFFLINE / ONLINE DETECTION
// ════════════════════════════════════════════════════════════

/**
 * updateOfflineBadge()
 * Shows/hides the "Offline" badge in the header based on
 * the current network status.
 */
function updateOfflineBadge() {
  var badge = document.getElementById('offline-badge');
  if (!badge) return;

  if (navigator.onLine) {
    badge.classList.add('hidden');
  } else {
    badge.classList.remove('hidden');
  }
}

// Listen for network changes
window.addEventListener('online',  updateOfflineBadge);
window.addEventListener('offline', updateOfflineBadge);


// ════════════════════════════════════════════════════════════
// STARTUP — runs when the page loads
// ════════════════════════════════════════════════════════════

/**
 * Everything here runs automatically when the page loads.
 * Think of this as the main() function.
 */
(function init() {
  // 1. Register the service worker for offline support
  registerServiceWorker();

  // 2. Check if we're offline and update the badge
  updateOfflineBadge();

  // 3. Show notification permission bar if needed
  setupNotificationBar();

  // 4. Render submissions list (only on home page)
  renderSubmissions();

  console.log('[App] Initialized ✅');
})();
