/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getMessaging, getToken, onMessage, isSupported, MessagePayload } from 'firebase/messaging';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { app, auth, db, handleFirestoreError, OperationType } from '../lib/firebase';

export const FCM_VAPID_KEY =
  'BNbxhUhl5i3azxVdRUrFySN2dOFsOQaUG26heQc5Kn4gt2DlIOGeMo9h4Iey7ALbd61_yaj4ZAU3UtVYhfuFaf4';

export const FCM_TOKEN_STORAGE_KEY = 'newphone_fcm_token';
export const FCM_TOKEN_UID_STORAGE_KEY = 'newphone_fcm_token_uid';
export const FCM_SW_URL = '/firebase-messaging-sw.js';
export const FCM_SW_SCOPE = '/firebase-cloud-messaging-push-scope';

export interface ForegroundPushPayload {
  id: string;
  title: string;
  body: string;
  url?: string;
  category?: string;
  productId?: string;
}

/**
 * Generates a deterministic Firestore-safe document ID (<= 128 chars, alphanumeric + _)
 * from an FCM registration token so each browser/device maps cleanly to one document.
 */
async function buildFcmDocId(token: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const encoded = new TextEncoder().encode(token);
      const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      return `fcm_${hex}`;
    } catch {
      // Fallback below
    }
  }
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < token.length; i++) {
    const ch = token.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `fcm_${part1}${part2}_${token.length}`;
}

/**
 * Plays a gentle foreground notification chime via Web Audio API.
 */
export function playForegroundNotificationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880.0, ctx.currentTime + 0.09);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.004, ctx.currentTime + 0.4);

    osc.start();
    osc.stop(ctx.currentTime + 0.42);
  } catch {
    // Audio playback may be blocked prior to user interaction
  }
}

/**
 * Registers the dedicated FCM Service Worker under an isolated scope so it never
 * conflicts with the main PWA Service Worker (/sw.js on scope '/').
 */
export async function registerMessagingServiceWorker(): Promise<ServiceWorkerRegistration | undefined> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return undefined;
  }

  const registration = await navigator.serviceWorker.register(FCM_SW_URL, {
    scope: FCM_SW_SCOPE,
  });

  // Ensure the registered worker is active before passing to getToken
  const worker = registration.installing || registration.waiting || registration.active;
  if (worker && worker.state !== 'activated') {
    await new Promise<void>((resolve) => {
      const timeout = setTimeout(resolve, 4000);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated' || worker.state === 'redundant') {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
  }

  return registration;
}

/**
 * Persists an FCM token in Firestore (`fcm_tokens`) and `localStorage` to avoid duplicate work.
 */
export async function saveFcmTokenToFirestore(token: string, userIdOverride?: string): Promise<void> {
  if (!token) return;
  const resolvedUserId = userIdOverride || auth.currentUser?.uid || 'guest';

  try {
    const cachedToken = localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
    const cachedUid = localStorage.getItem(FCM_TOKEN_UID_STORAGE_KEY);
    if (cachedToken === token && cachedUid === resolvedUserId) {
      return;
    }
  } catch {
    // Ignore localStorage access errors
  }

  const docId = await buildFcmDocId(token);
  const path = `fcm_tokens/${docId}`;

  try {
    const payload: Record<string, unknown> = {
      token,
      userId: resolvedUserId,
      updatedAt: new Date().toISOString(),
      updatedTs: serverTimestamp(),
      platform: 'web',
    };
    if (auth.currentUser?.email) {
      payload.userEmail = auth.currentUser.email;
    }

    await setDoc(doc(db, 'fcm_tokens', docId), payload, { merge: true });

    try {
      localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
      localStorage.setItem(FCM_TOKEN_UID_STORAGE_KEY, resolvedUserId);
    } catch {
      // Ignore localStorage write errors
    }
  } catch (error) {
    console.warn('Could not persist FCM token to Firestore:', error);
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch {
      // Non-fatal in UI flow; avoid crashing notification activation UX
    }
  }
}

/**
 * Requests browser notification permission, extracts the FCM token with the project's VAPID key
 * and isolated Service Worker registration, and saves it to localStorage + Firestore `fcm_tokens`.
 */
export async function activateFcmPushNotifications(
  userIdOverride?: string
): Promise<{ status: 'granted' | 'denied' | 'default' | 'unsupported'; token: string | null }> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { status: 'unsupported', token: null };
  }

  let permission: NotificationPermission = window.Notification.permission;
  if (permission !== 'granted') {
    try {
      permission = await window.Notification.requestPermission();
    } catch (err) {
      console.warn('Notification.requestPermission failed:', err);
      return { status: 'default', token: null };
    }
  }

  if (permission !== 'granted') {
    return { status: permission, token: null };
  }

  // Reuse cached FCM token from localStorage to avoid repeated getToken requests
  try {
    const cachedToken = localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
    if (cachedToken) {
      await saveFcmTokenToFirestore(cachedToken, userIdOverride);
      return { status: 'granted', token: cachedToken };
    }
  } catch {
    // Proceed to fetch token if localStorage fails
  }

  try {
    const supported = await isSupported();
    if (!supported) {
      return { status: 'granted', token: null };
    }

    const serviceWorkerRegistration = await registerMessagingServiceWorker();
    const messaging = getMessaging(app);
    const fcmToken = await getToken(messaging, {
      vapidKey: FCM_VAPID_KEY,
      serviceWorkerRegistration,
    });

    if (fcmToken) {
      await saveFcmTokenToFirestore(fcmToken, userIdOverride);
      return { status: 'granted', token: fcmToken };
    }
  } catch (err) {
    console.warn('FCM token extraction skipped or unavailable in current context:', err);
  }

  return { status: 'granted', token: null };
}

/**
 * Silently syncs a cached or granted FCM token when auth user changes (e.g. guest -> signed-in UID).
 */
export async function syncCachedFcmTokenForUser(userId?: string): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;

  const targetUserId = userId || auth.currentUser?.uid || 'guest';

  try {
    const cachedToken = localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
    if (cachedToken) {
      await saveFcmTokenToFirestore(cachedToken, targetUserId);
      return;
    }

    const supported = await isSupported();
    if (!supported) return;

    const serviceWorkerRegistration = await registerMessagingServiceWorker();
    const messaging = getMessaging(app);
    const fcmToken = await getToken(messaging, {
      vapidKey: FCM_VAPID_KEY,
      serviceWorkerRegistration,
    });
    if (fcmToken) {
      await saveFcmTokenToFirestore(fcmToken, targetUserId);
    }
  } catch (err) {
    console.debug('Silent FCM token sync skipped:', err);
  }
}

/**
 * Attaches an FCM foreground message listener (`onMessage`) to show an in-app Toast and play sound.
 */
export async function subscribeForegroundMessages(
  onPayload: (msg: ForegroundPushPayload) => void
): Promise<() => void> {
  if (typeof window === 'undefined') return () => {};

  try {
    const supported = await isSupported();
    if (!supported) return () => {};

    const messaging = getMessaging(app);
    const unsubscribe = onMessage(messaging, (payload: MessagePayload) => {
      const title =
        payload.notification?.title ||
        payload.data?.title ||
        'إشعار جديد من نيو فون 📱';
      const body =
        payload.notification?.body ||
        payload.data?.body ||
        'لديك تحديث جديد في المتجر.';

      playForegroundNotificationChime();

      onPayload({
        id: payload.messageId || `fcm-${Date.now()}`,
        title,
        body,
        url: payload.data?.url || payload.fcmOptions?.link,
        category: payload.data?.category,
        productId: payload.data?.productId,
      });
    });

    return unsubscribe;
  } catch (err) {
    console.debug('Foreground FCM listener unavailable:', err);
    return () => {};
  }
}
