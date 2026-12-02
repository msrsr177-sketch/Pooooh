import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export interface OneSignalNotificationsAPI {
  permission: boolean;
  permissionNative?: NotificationPermission;
  requestPermission: () => Promise<boolean | void>;
  addEventListener?: (event: string, listener: (granted: boolean) => void) => void;
  removeEventListener?: (event: string, listener: (granted: boolean) => void) => void;
}

export interface OneSignalSDK {
  Notifications: OneSignalNotificationsAPI;
}

declare global {
  interface Window {
    OneSignal?: OneSignalSDK;
    OneSignalDeferred?: Array<(OneSignal: OneSignalSDK) => void | Promise<void>>;
    __oneSignalReady?: boolean;
    __oneSignalOriginRestricted?: boolean;
    AndroidSettings?: {
      openAppSettings: () => void;
    };
  }
}

export const ONESIGNAL_PERMISSION_GRANTED_EVENT = 'onesignal-permission-granted';

/**
 * Check if the application is running as a native app (Capacitor Android/iOS)
 */
export const isNativePlatform = (): boolean => {
  return Capacitor.isNativePlatform();
};

/**
 * Waits for the OneSignal v16 Web SDK to finish initializing via OneSignalDeferred.
 */
export const waitForOneSignal = (timeoutMs = 4000): Promise<OneSignalSDK | null> => {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.__oneSignalOriginRestricted) return Promise.resolve(null);
  if (window.__oneSignalReady && window.OneSignal?.Notifications) {
    return Promise.resolve(window.OneSignal);
  }

  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(window.__oneSignalReady && window.OneSignal?.Notifications ? window.OneSignal : null);
      }
    }, timeoutMs);

    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push((OneSignal) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        if (window.__oneSignalOriginRestricted || !window.__oneSignalReady) {
          resolve(null);
          return;
        }
        resolve(OneSignal);
      }
    });
  });
};

/**
 * Checks synchronous/immediate OneSignal subscription flag if SDK is loaded.
 */
export const isOneSignalSubscribed = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.__oneSignalReady && window.OneSignal?.Notifications?.permission);
};

/**
 * Gets the current notification permission status.
 * Uses OneSignal.Notifications.permission when available on Web.
 */
export const getNotificationPermission = async (): Promise<'granted' | 'denied' | 'default' | 'unsupported'> => {
  if (typeof window === 'undefined') return 'unsupported';

  if (isNativePlatform()) {
    try {
      const status = await LocalNotifications.checkPermissions();
      const display = status.display;
      if (display === 'granted') return 'granted';
      if (display === 'denied') return 'denied';
      return 'default';
    } catch (err) {
      console.warn('Failed to check Capacitor native permission:', err);
      return 'default';
    }
  }

  if (window.__oneSignalReady && window.OneSignal?.Notifications?.permission) {
    return 'granted';
  }

  if ('Notification' in window) {
    if (window.Notification.permission === 'granted') {
      return 'granted';
    }
    if (window.Notification.permission === 'denied') {
      return 'denied';
    }
  }

  // Wait briefly for OneSignal SDK if it is still loading and not origin-restricted
  const oneSignal = await waitForOneSignal(1500);
  if (oneSignal?.Notifications?.permission) {
    return 'granted';
  }

  if ('Notification' in window) {
    return window.Notification.permission;
  }

  return 'unsupported';
};

/**
 * Requests notification permission via OneSignal Web Push v16 SDK (or Capacitor on native).
 */
export const requestNotificationPermission = async (): Promise<'granted' | 'denied' | 'default'> => {
  if (typeof window === 'undefined') return 'default';

  if (isNativePlatform()) {
    try {
      const response = await LocalNotifications.requestPermissions();
      const display = response.display;
      if (display === 'granted') return 'granted';
      if (display === 'denied') return 'denied';
      return 'default';
    } catch (err) {
      console.error('Failed to request Capacitor permission:', err);
      return 'default';
    }
  }

  try {
    const oneSignal =
      window.__oneSignalReady && window.OneSignal?.Notifications
        ? window.OneSignal
        : await waitForOneSignal(4000);

    if (oneSignal?.Notifications && window.__oneSignalReady) {
      await oneSignal.Notifications.requestPermission();
      const isGranted =
        Boolean(oneSignal.Notifications.permission) ||
        ('Notification' in window && window.Notification.permission === 'granted');

      if (isGranted) {
        window.dispatchEvent(new CustomEvent(ONESIGNAL_PERMISSION_GRANTED_EVENT));
        return 'granted';
      }

      if ('Notification' in window && window.Notification.permission === 'denied') {
        return 'denied';
      }
      return 'default';
    }

    // Fallback when running on preview domain or if OneSignal CDN failed to load
    if ('Notification' in window) {
      const res = await window.Notification.requestPermission();
      if (res === 'granted') {
        window.dispatchEvent(new CustomEvent(ONESIGNAL_PERMISSION_GRANTED_EVENT));
      }
      return res;
    }
  } catch (err) {
    console.warn('Notification permission request failed:', err);
    if ('Notification' in window && window.Notification.permission === 'denied') {
      return 'denied';
    }
  }

  return 'default';
};

/**
 * Subscribes to OneSignal permission changes and app-wide permission granted events.
 */
export const subscribeOneSignalPermissionChange = (
  onChange: (granted: boolean) => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};

  let isDisposed = false;
  let boundOneSignal: OneSignalSDK | null = null;

  const handleCustomGranted = () => {
    if (!isDisposed) onChange(true);
  };

  const handleSdkChange = (granted: boolean) => {
    if (!isDisposed) onChange(Boolean(granted));
  };

  window.addEventListener(ONESIGNAL_PERMISSION_GRANTED_EVENT, handleCustomGranted);

  if (window.__oneSignalReady && window.OneSignal?.Notifications?.addEventListener) {
    boundOneSignal = window.OneSignal;
    boundOneSignal.Notifications.addEventListener('permissionChange', handleSdkChange);
  } else if (!window.__oneSignalOriginRestricted) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push((OneSignal) => {
      if (isDisposed || window.__oneSignalOriginRestricted || !window.__oneSignalReady) return;
      if (OneSignal.Notifications.permission) {
        onChange(true);
      }
      if (OneSignal.Notifications.addEventListener) {
        boundOneSignal = OneSignal;
        OneSignal.Notifications.addEventListener('permissionChange', handleSdkChange);
      }
    });
  }

  return () => {
    isDisposed = true;
    window.removeEventListener(ONESIGNAL_PERMISSION_GRANTED_EVENT, handleCustomGranted);
    if (boundOneSignal?.Notifications?.removeEventListener) {
      boundOneSignal.Notifications.removeEventListener('permissionChange', handleSdkChange);
    }
  };
};

/**
 * Displays a local notification for immediate confirmation feedback.
 */
export const showLocalNotification = async (title: string, body: string) => {
  if (typeof window === 'undefined') return;

  if (isNativePlatform()) {
    try {
      const permission = await getNotificationPermission();
      if (permission === 'granted') {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: Math.floor(Math.random() * 100000) + 1,
              title: title,
              body: body,
              smallIcon: 'ic_launcher',
              actionTypeId: '',
              extra: null
            }
          ]
        });
      }
    } catch (err) {
      console.error('Failed to schedule native local notification:', err);
    }
    return;
  }

  if ('Notification' in window && window.Notification.permission === 'granted') {
    try {
      new window.Notification(title, { body, icon: '/logo.png' });
    } catch (err) {
      console.warn('Failed to display web notification fallback:', err);
    }
  }
};

/**
 * Attempts to launch the native Android device App Settings page
 * for this app so users can manually toggle notifications on.
 */
export const openNativeAppSettings = (): boolean => {
  if (typeof window !== 'undefined' && window.AndroidSettings?.openAppSettings) {
    try {
      window.AndroidSettings.openAppSettings();
      return true;
    } catch (err) {
      console.error('Failed to open native settings screen:', err);
    }
  }
  return false;
};
