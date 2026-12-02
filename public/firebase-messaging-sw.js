/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/12.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.13.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyDLXTVwtjSKZHIn-rz2svHrwdnpmInZ3pc",
  authDomain: "studio-152290564-65b81.firebaseapp.com",
  databaseURL: "https://studio-152290564-65b81-default-rtdb.firebaseio.com",
  projectId: "studio-152290564-65b81",
  storageBucket: "studio-152290564-65b81.firebasestorage.app",
  messagingSenderId: "314081651799",
  appId: "1:314081651799:web:2547c94277c22ce1694712",
  measurementId: "G-08X84G4110"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Handle background / closed-app push notifications via FCM
messaging.onBackgroundMessage((payload) => {
  const notifData = payload.notification || {};
  const customData = payload.data || {};

  const notificationTitle = notifData.title || customData.title || 'نيو فون 📱';
  const notificationBody = notifData.body || customData.body || 'لديك إشعار وتحديث جديد من متجر نيو فون!';
  const targetUrl = customData.url || (payload.fcmOptions && payload.fcmOptions.link) || '/';

  const notificationOptions = {
    body: notificationBody,
    icon: notifData.icon || '/logo.png',
    badge: '/logo.png',
    image: notifData.image || customData.image || undefined,
    dir: 'rtl',
    lang: 'ar',
    vibrate: [200, 100, 200],
    tag: customData.tag || 'newphone-fcm-notification',
    renotify: true,
    data: {
      url: targetUrl,
      category: customData.category || '',
      productId: customData.productId || ''
    }
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if ('focus' in client) {
          client.focus();
          if (targetUrl && targetUrl !== '/' && 'navigate' in client) {
            return client.navigate(targetUrl);
          }
          return client;
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
