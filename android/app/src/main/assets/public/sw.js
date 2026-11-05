/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Buma Store Background Service Worker for Closed-State Push & Local Notifications
self.addEventListener('push', function(event) {
  let data = { title: 'بومة ستور 🦉', body: 'لديك إشعار شحن تلقائي جديد متوفر الآن!' };
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'بومة ستور 🦉', body: event.data.text() };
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
