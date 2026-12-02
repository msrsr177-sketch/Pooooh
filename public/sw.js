/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Buma Store Background Service Worker for Closed-State Push & Local Polling Notifications
const FIRESTORE_URL = 'https://firestore.googleapis.com/v1/projects/studio-152290564-65b81/databases/ai-studio-65afde13-90de-4c32-bfd9-b338a54a6c5d/documents/globals/store';
let lastSeenNotifIds = [];

// Helper to safely load last seen notification IDs from cache storage/memory
async function loadSeenIds() {
  if (lastSeenNotifIds.length > 0) return lastSeenNotifIds;
  try {
    const cache = await caches.open('buma-stored-notifs-v1');
    const response = await cache.match('/notif-check-seen');
    if (response) {
      const txt = await response.text();
      lastSeenNotifIds = JSON.parse(txt);
    }
  } catch (err) {
    console.debug('Seen local cache not active yet.');
  }
  return lastSeenNotifIds;
}

// Helper to save last seen notification IDs
async function saveSeenIds(ids) {
  lastSeenNotifIds = ids;
  try {
    const cache = await caches.open('buma-stored-notifs-v1');
    await cache.put('/notif-check-seen', new Response(JSON.stringify(ids)));
  } catch (err) {
    console.debug('Failed saving seen state to background cache.');
  }
}

// Helper function to query Firestore and show browser notification if a new one is found
async function checkNewNotificationsAndShow() {
  try {
    const response = await fetch(FIRESTORE_URL);
    if (!response.ok) return;
    const data = await response.json();
    
    // Check if notifications exist in document response
    const fields = data.fields;
    if (!fields || !fields.notifications || !fields.notifications.arrayValue || !fields.notifications.arrayValue.values) {
      return;
    }

    const seenIds = await loadSeenIds();
    const isFirstRun = seenIds.length === 0;

    const notifs = fields.notifications.arrayValue.values;
    let newIdsList = [...seenIds];
    let hasAlerted = false;

    for (let index = 0; index < notifs.length; index++) {
      const item = notifs[index];
      if (item.mapValue && item.mapValue.fields) {
        const notifFields = item.mapValue.fields;
        const id = notifFields.id ? notifFields.id.stringValue : '';
        const title = notifFields.title ? notifFields.title.stringValue : '';
        const desc = notifFields.desc ? notifFields.desc.stringValue : '';
        
        if (id && !seenIds.includes(id)) {
          newIdsList.push(id);
          
          if (!isFirstRun && !hasAlerted) {
            // Trigger background alert!
            self.registration.showNotification(title || 'نيو فون 📱', {
              body: desc || 'تنبيه جديد متوفر في مركز الرسائل!',
              icon: '/logo.png',
              badge: '/logo.png',
              vibrate: [200, 100, 200],
              data: { url: '/' }
            });
            hasAlerted = true; // Alert once per cycle to prevent spamming
          }
        }
      }
    }

    await saveSeenIds(newIdsList);
  } catch (err) {
    console.debug('Polling firestore notifications in background failed silently (offline):', err);
  }
}

// Set up periodic sync or timer check inside service worker background
self.addEventListener('install', function(event) {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    clients.claim().then(() => {
      // Run initial check
      return checkNewNotificationsAndShow();
    })
  );
});

// Periodic polling loop inside background (runs every 60 seconds if active)
setInterval(() => {
  checkNewNotificationsAndShow();
}, 60000);

// Handle push notifications (fallback if direct push messages are dispatched)
self.addEventListener('push', function(event) {
  let data = { title: 'نيو فون 📱', body: 'لديك إشعار شحن تلقائي جديد متوفر الآن!' };
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'نيو فون 📱', body: event.data.text() };
    }
  }

  const options = {
    body: data.body,
    icon: '/logo.png',
    badge: '/logo.png',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      { action: 'explore', title: 'فتح المتجر والتتبع 🔍' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow('/')
  );
});
