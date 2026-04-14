# Build a PWA Office Forms App — Step-by-Step Tutorial

> **Who this is for:** PHP developers who are new to Progressive Web Apps (PWA) and basic JavaScript. No framework knowledge needed.

---

## What You Will Build

A mobile-friendly web app where office staff can submit forms:
- **Leave Application** — request annual, sick, or emergency leave
- **Maintenance Request** — report building issues with photo and GPS location

The app will:
- ✅ Work **offline** (no internet needed after first load)
- ✅ Show **push-style notifications** when a form is submitted
- ✅ Offer an **"Install App"** banner (runs like a native app)
- ✅ Access the device **camera** and **GPS location**
- ✅ Save all data to **localStorage** (no database or server)

---

## Concepts vs. PHP Equivalents

| Web / PWA Concept         | PHP Equivalent                          |
|---------------------------|-----------------------------------------|
| `localStorage`            | `$_SESSION` (but permanent)             |
| `JSON.stringify()`        | `serialize()` or `json_encode()`        |
| `JSON.parse()`            | `unserialize()` or `json_decode()`      |
| Service Worker            | A background PHP worker / queue process |
| Cache API                 | File-based cache in PHP                 |
| `fetch()`                 | `file_get_contents()` / `curl`          |
| `Promise.then()`          | Callback after an async operation       |
| `async/await`             | Synchronous PHP code (waits for result) |

---

## Project File Structure

```
pwa-office-forms/
│
├── index.html              ← Home page: shows available forms + past submissions
├── form-leave.html         ← Form 1: Leave Application
├── form-maintenance.html   ← Form 2: Maintenance Request (camera + GPS)
│
├── manifest.json           ← PWA metadata (name, icon, colours)
├── sw.js                   ← Service Worker (offline caching + notifications)
│
├── css/
│   └── style.css           ← All styles
│
├── js/
│   ├── app.js              ← Main logic (SW registration, install banner)
│   ├── storage.js          ← localStorage helper functions
│   └── notifications.js    ← Notification helper functions
│
└── icons/
    ├── icon-192.png        ← App icon (small, for home screen)
    └── icon-512.png        ← App icon (large, for splash screen)
```

---

## Step 1 — Create the Project Folder

```bash
mkdir pwa-office-forms
cd pwa-office-forms
mkdir css js icons
```

> **Note:** To test PWAs, you need a local web server. A simple option:
> ```bash
> # Python (usually pre-installed on Mac/Linux)
> python3 -m http.server 8080
> # Then open: http://localhost:8080
> ```
> Service Workers **do not work** when you open an HTML file directly (`file:///...`). You must use `http://localhost`.

---

## Step 2 — Create the PWA Manifest (`manifest.json`)

The manifest tells the browser how your app should look and behave when installed.

```json
{
  "name": "Office Forms App",
  "short_name": "OfficeForms",
  "description": "Submit office applications easily — works offline",
  "start_url": "/index.html",
  "display": "standalone",
  "background_color": "#f0f4ff",
  "theme_color": "#2563eb",
  "icons": [
    {
      "src": "icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

**Key fields explained:**

| Field            | What it does                                              |
|------------------|-----------------------------------------------------------|
| `name`           | Full app name shown during install                        |
| `short_name`     | Short name shown under the home screen icon               |
| `start_url`      | The page that opens when user launches the installed app  |
| `display`        | `standalone` = no browser toolbar (looks like native app) |
| `theme_color`    | Browser toolbar / status bar colour on mobile             |
| `background_color`| Colour of the splash screen while app loads              |
| `icons`          | Array of icon images in different sizes                   |

**Link the manifest in every HTML file's `<head>`:**
```html
<link rel="manifest" href="manifest.json" />
<meta name="theme-color" content="#2563eb" />
```

---

## Step 3 — Create the Service Worker (`sw.js`)

The Service Worker is the heart of the PWA. It is a JavaScript file that runs **in the background**, separate from your web page.

Think of it as a **proxy server inside the browser**:
- When a page requests a file, the SW intercepts it
- If the file is cached, it serves from cache (works offline)
- Otherwise, it fetches from the network

### Three key lifecycle events:

```
install → activate → fetch
```

#### `install` — Cache your files when SW first installs

```javascript
const CACHE_NAME = 'office-forms-v1';
const FILES_TO_CACHE = [
  '/index.html',
  '/form-leave.html',
  '/css/style.css',
  '/js/app.js',
  // ... all your files
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting(); // Activate immediately, don't wait
});
```

#### `activate` — Delete old caches when you update

```javascript
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (cacheNames) {
      return Promise.all(
        cacheNames.map(function (name) {
          if (name !== CACHE_NAME) {
            return caches.delete(name); // Remove old version
          }
        })
      );
    })
  );
  self.clients.claim(); // Take control of open tabs now
});
```

#### `fetch` — Serve from cache, fall back to network

```javascript
self.addEventListener('fetch', function (event) {
  event.respondWith(
    caches.match(event.request).then(function (cachedResponse) {
      if (cachedResponse) {
        return cachedResponse; // Serve cached copy (works offline!)
      }
      return fetch(event.request); // Try the network
    })
  );
});
```

> **Important:** When you update your files, change `CACHE_NAME` (e.g., `'office-forms-v2'`). This triggers a new install and the old cache is deleted.

### Register the Service Worker (in `app.js`)

```javascript
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(function (registration) {
      console.log('SW registered:', registration.scope);
    })
    .catch(function (error) {
      console.error('SW registration failed:', error);
    });
}
```

> **Add this to every HTML page** or put it in a shared `app.js` that you include on every page.

---

## Step 4 — Create the App Icons

The PWA requires icons in at least two sizes: 192×192 and 512×512 pixels.

### Option A — Generate with Python (quick, solid-colour icon)

```python
# Run this in terminal: python3 generate-icons.py
import struct, zlib

def make_png(width, height, color):
    def chunk(name, data):
        c = name + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xFFFFFFFF)
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0))
    r, g, b = color
    raw = b''.join(b'\x00' + bytes([r,g,b] * width) for _ in range(height))
    idat = chunk(b'IDAT', zlib.compress(raw))
    iend = chunk(b'IEND', b'')
    return sig + ihdr + idat + iend

for size in [192, 512]:
    with open(f'icons/icon-{size}.png', 'wb') as f:
        f.write(make_png(size, size, (37, 99, 235)))  # Blue: #2563eb
```

### Option B — Use a real image editor
Create a square image (any size) and export as:
- `icons/icon-192.png` (192×192 pixels)
- `icons/icon-512.png` (512×512 pixels)

### Option C — Use an online PWA icon generator
Sites like **PWA Asset Generator** or **RealFaviconGenerator** can create all sizes from one source image.

---

## Step 5 — Create the HTML Pages

Each HTML page needs these PWA tags in `<head>`:

```html
<link rel="manifest" href="manifest.json" />
<meta name="theme-color" content="#2563eb" />

<!-- For iPhones (Safari doesn't fully support the manifest yet) -->
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="OfficeForms" />
<link rel="apple-touch-icon" href="icons/icon-192.png" />
```

### The Install Banner (HTML)

This `<div>` is hidden by default. JavaScript shows it when the app can be installed:

```html
<div id="install-banner" class="install-banner hidden">
  <div class="install-banner-content">
    <span>📲 Install this app on your device for offline use!</span>
    <div>
      <button id="btn-install">Install</button>
      <button id="btn-dismiss">Later</button>
    </div>
  </div>
</div>
```

---

## Step 6 — Implement the Install Banner (JavaScript)

The browser fires `beforeinstallprompt` when all PWA criteria are met. We capture it and use it to show our own custom banner.

```javascript
// Store the event so we can use it when user clicks Install
var deferredInstallPrompt = null;

// Capture the browser's install prompt event
window.addEventListener('beforeinstallprompt', function (event) {
  event.preventDefault(); // Don't show the browser's default banner
  deferredInstallPrompt = event; // Save it for later
  showInstallBanner();
});

// When user clicks our Install button:
document.getElementById('btn-install').addEventListener('click', function () {
  deferredInstallPrompt.prompt(); // Show the native install dialog

  deferredInstallPrompt.userChoice.then(function (result) {
    deferredInstallPrompt = null; // Can only use prompt once
    hideInstallBanner();
  });
});
```

> **PWA Install Criteria (Chrome/Edge):**
> - HTTPS (or localhost)
> - Has `manifest.json` with required fields
> - Has a service worker with a `fetch` handler
> - Has icons in 192×192 and 512×512
> - Has not been dismissed by user recently

---

## Step 7 — Implement localStorage (storage.js)

localStorage stores data as **key-value pairs**. Both key and value must be strings.
Since we store arrays of objects, we convert to/from JSON.

```javascript
var STORAGE_KEY = 'office_submissions';

// SAVE a submission
function saveSubmission(formType, data) {
  var submissions = getAllSubmissions(); // Get existing

  var newRecord = {
    id:          'submit_' + Date.now(), // Unique ID
    formType:    formType,
    submittedAt: new Date().toISOString(),
    status:      'pending',
    data:        data                    // The form fields
  };

  submissions.unshift(newRecord);        // Add to front (newest first)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  return newRecord;
}

// GET all submissions
function getAllSubmissions() {
  var raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}
```

**How to view your stored data in the browser:**
1. Open Developer Tools (`F12` or `Cmd+Option+I`)
2. Go to **Application** tab → **Local Storage** → your site
3. You'll see the `office_submissions` key with all your data

---

## Step 8 — Implement Notifications

### Request Permission (must happen on user gesture — e.g., button click)

```javascript
function requestPermission() {
  if (!('Notification' in window)) return; // Browser doesn't support it

  Notification.requestPermission().then(function (permission) {
    console.log('Permission:', permission); // 'granted', 'denied', or 'default'
  });
}
```

### Show a Notification

```javascript
function showNotification(title, body) {
  if (Notification.permission !== 'granted') return;

  // Prefer service worker notifications (appear in OS notification tray)
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.ready.then(function (registration) {
      registration.showNotification(title, {
        body: body,
        icon: '/icons/icon-192.png'
      });
    });
  } else {
    // Fallback: basic browser notification
    new Notification(title, { body: body, icon: '/icons/icon-192.png' });
  }
}
```

### Handle notification clicks in the Service Worker

```javascript
// In sw.js
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(clients.openWindow('/index.html'));
});
```

---

## Step 9 — Access Camera (JavaScript)

The **MediaDevices API** gives JavaScript access to the camera and microphone.

```javascript
// Ask for camera permission and get a video stream
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
  .then(function (stream) {
    var video = document.getElementById('my-video');
    video.srcObject = stream; // Show live camera feed
  })
  .catch(function (err) {
    console.error('Camera error:', err);
  });

// Capture a photo: draw video frame to canvas, export as base64
function capturePhoto() {
  var video  = document.getElementById('my-video');
  var canvas = document.getElementById('my-canvas');
  canvas.width  = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.8); // Base64 JPEG string
}

// Stop camera (turns off the camera LED)
function stopCamera(stream) {
  stream.getTracks().forEach(function (track) { track.stop(); });
}
```

---

## Step 10 — Access GPS Location (JavaScript)

The **Geolocation API** gets the device's GPS coordinates.

```javascript
navigator.geolocation.getCurrentPosition(
  function (position) {
    // Success: coordinates are available
    var lat = position.coords.latitude;
    var lng = position.coords.longitude;
    console.log('Location:', lat, lng);
  },
  function (error) {
    // Error: codes — 1=denied, 2=unavailable, 3=timeout
    console.error('Location error:', error.code);
  },
  {
    enableHighAccuracy: true, // Use GPS chip (more accurate, uses more battery)
    timeout: 10000,           // Give up after 10 seconds
    maximumAge: 0             // Don't use a cached position
  }
);
```

> The browser will ask the user for permission first. On mobile, make sure your site is served over HTTPS for GPS to work.

---

## Step 11 — Handle Form Submission

```javascript
document.getElementById('my-form').addEventListener('submit', function (event) {
  event.preventDefault(); // Prevent page reload

  // 1. Validate fields
  if (!validateForm()) return;

  // 2. Collect data
  var data = {
    name: document.getElementById('name').value.trim(),
    // ... other fields
  };

  // 3. Save to localStorage
  saveSubmission('my-form-type', data);

  // 4. Show success notification
  showNotification('✅ Submitted!', 'Your form has been received.');

  // 5. Show success message
  document.getElementById('form-wrapper').classList.add('hidden');
  document.getElementById('success-message').classList.remove('hidden');
});
```

---

## Step 12 — Test Your PWA

### Run a local server
```bash
cd pwa-office-forms
python3 -m http.server 8080
```

### Open in Chrome
Go to `http://localhost:8080`

### Check PWA status in Chrome DevTools
1. Press `F12` → Open DevTools
2. Go to **Application** tab
3. Check:
   - **Manifest** — should show your app info with no errors
   - **Service Workers** — should show `sw.js` as Activated and Running
   - **Cache Storage** — should list `office-forms-v1` with your cached files
   - **Local Storage** — shows your form submissions after you submit

### Test offline mode
1. In DevTools → **Network** tab → check **Offline**
2. Reload the page — it should still work!
3. Submit a form — data saves to localStorage
4. Uncheck **Offline** — you're back online

### Test install on mobile
1. Open your HTTPS URL on an Android phone in Chrome
2. Tap the three-dot menu → **Add to Home Screen**
3. On iPhone with Safari → Share button → **Add to Home Screen**

---

## Step 13 — Deploy (Make It Live)

For the PWA to work properly on real devices, it **must be served over HTTPS**.

### Free hosting options:
| Platform        | How to deploy                              |
|-----------------|--------------------------------------------|
| **Netlify**     | Drag & drop your folder on netlify.com     |
| **Vercel**      | `npm i -g vercel` then `vercel` command    |
| **GitHub Pages**| Push to a GitHub repo, enable Pages        |
| **Cloudflare Pages** | Connect repo or drag and drop         |

All of these provide free HTTPS automatically.

---

## Adding a Real Push Server (Advanced)

The current app shows **local notifications** (triggered by the app itself).
For notifications sent **even when the app is closed**, you need a push server.

### Concept:
```
Browser ←→ Push Service (Google/Mozilla/Apple)
              ↑
         Your server sends a push message
              ↓
         Push Service delivers it to browser
              ↓
         Service worker receives 'push' event → shows notification
```

### Steps:
1. Generate VAPID keys:
   ```bash
   npm install -g web-push
   web-push generate-vapid-keys
   ```
2. Subscribe the user's browser to push:
   ```javascript
   registration.pushManager.subscribe({
     userVisibleOnly: true,
     applicationServerKey: 'YOUR_PUBLIC_VAPID_KEY'
   });
   ```
3. Send a push from your server (PHP example):
   ```php
   // Use the minishlink/web-push PHP library
   $webPush->sendOneNotification($subscription, json_encode([
     'title' => 'Form Update',
     'body'  => 'Your leave has been approved!'
   ]));
   ```
4. The `push` event handler in `sw.js` is already in place!

---

## Common Troubleshooting

| Problem                           | Cause & Fix                                                      |
|-----------------------------------|------------------------------------------------------------------|
| SW not registering                | Must be on `http://localhost` or HTTPS — not `file:///`          |
| Install banner not showing        | Check DevTools → Application → Manifest for errors              |
| Old version still showing         | Change `CACHE_NAME` in `sw.js` and hard-refresh (`Ctrl+Shift+R`)|
| Notifications not showing         | Check permission in DevTools → Application → Notifications       |
| Camera not working                | Must be on HTTPS; check browser permissions                      |
| GPS not working                   | Must be on HTTPS; check browser/OS location permissions          |
| Changes not reflecting            | Hard-refresh or go to DevTools → Application → SW → Skip waiting |

---

## Quick Reference

```javascript
// localStorage
localStorage.setItem('key', JSON.stringify(data)); // Save
JSON.parse(localStorage.getItem('key'));            // Load
localStorage.removeItem('key');                    // Delete

// Notifications
Notification.requestPermission();                  // Ask for permission
new Notification('Title', { body: 'Text' });       // Simple notification
registration.showNotification('Title', options);   // SW notification (better)

// Geolocation
navigator.geolocation.getCurrentPosition(success, error, options);

// Camera
navigator.mediaDevices.getUserMedia({ video: true }).then(stream => ...);
canvas.getContext('2d').drawImage(video, 0, 0);    // Capture frame
canvas.toDataURL('image/jpeg', 0.8);               // Export as base64

// Service Worker
navigator.serviceWorker.register('/sw.js');         // Register SW
caches.open('name').then(c => c.addAll([...]));    // Cache files
caches.match(request)                              // Check cache
```

---

*Built with plain HTML, CSS, and JavaScript — no frameworks required.*
