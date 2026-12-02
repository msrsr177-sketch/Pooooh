import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { activateFcmPushNotifications } from './fcmService';

/**
 * Check if the application is running as a native app (Capacitor Android/iOS)
 */
export const isNativePlatform = (): boolean => {
  return Capacitor.isNativePlatform();
};

/**
 * Gets the current notification permission status.
 * Standardizes the return value as 'granted' | 'denied' | 'default' | 'unsupported'.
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

  // Web Browser Fallback
  if ('Notification' in window) {
    return window.Notification.permission;
  }

  return 'unsupported';
};

/**
 * Requests notification permission from the system and activates FCM Push Token on web.
 * On Native (Capacitor), this triggers the native Android system prompt.
 * On Web, this triggers Notification.requestPermission() + getToken() and saves to Firestore fcm_tokens.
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

  // Web Browser: Request Permission + Extract & Store FCM Token
  if ('Notification' in window) {
    try {
      const { status } = await activateFcmPushNotifications();
      if (status === 'granted' || status === 'denied' || status === 'default') {
        return status;
      }
      return 'default';
    } catch (err) {
      console.warn('Web notification permission request failed:', err);
      return 'default';
    }
  }

  return 'default';
};

/**
 * Displays a local push notification system-wide.
 * Works seamlessly inside both browser and mobile device contexts.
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
              smallIcon: 'ic_launcher', // Fallback to standard icon in android drawable folder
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

  // Web Browser Fallback
  if ('Notification' in window && window.Notification.permission === 'granted') {
    try {
      new window.Notification(title, { body });
    } catch (err) {
      console.warn('Failed to display web notification fallback:', err);
    }
  }
};

/**
 * Global interface augmentation for direct Native Java Bridge interaction
 */
declare global {
  interface Window {
    AndroidSettings?: {
      openAppSettings: () => void;
    };
  }
}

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
