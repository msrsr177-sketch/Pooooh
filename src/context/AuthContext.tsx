/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocFromServer,
  updateDoc,
  collection,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { recordLoginEvent } from '../utils/analyticsHelper';
import { 
  requestNotificationPermission as nativeRequestNotifPermission, 
  getNotificationPermission 
} from '../utils/notificationsHelper';
import { PersonalOffer, PrivateMessage } from '../types';

export interface UserProfile {
  uid: string;
  email: string;
  username?: string;
  displayName?: string;
  photoURL?: string;
  lastNameChangeAt?: string;
  createdAt: string;
  notificationPermission?: string;
  storagePermission?: string;
  themePreference?: string;
}

export const ADMIN_EMAILS = ['hmdhadi07@gmail.com', 'bomastoore@gmail.com'];

const stripInvisibleChars = (val?: string | null): string =>
  (val || '').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '');

export const isAdminIdentifier = (input?: string | null): boolean => {
  const clean = stripInvisibleChars(input).trim().toLowerCase();
  return ADMIN_EMAILS.includes(clean);
};

export interface NameChangeCooldownInfo {
  canChange: boolean;
  daysRemaining: number;
  nextAvailableDate: Date | null;
}

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  personalOffers: PersonalOffer[];
  privateMessages: PrivateMessage[];
  authLoading: boolean;
  testConnectionOk: boolean;
  signIn: (email: string, code: string) => Promise<void>;
  signUp: (email: string, code: string, username?: string) => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  requestNotificationPermission: () => Promise<boolean>;
  requestStoragePermission: () => Promise<boolean>;
  themeSetting: string;
  setThemeSetting: (theme: string) => Promise<void>;
  updateProfilePhoto: (photoDataUrl: string) => Promise<void>;
  updateProfileName: (newName: string) => Promise<void>;
  getNameChangeCooldown: () => NameChangeCooldownInfo;
  markPersonalOfferRead: (offerId: string) => Promise<void>;
  markPrivateMessageRead: (messageId: string) => Promise<void>;
  markAllPrivateMessagesRead: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [personalOffers, setPersonalOffers] = useState<PersonalOffer[]>([]);
  const [privateMessages, setPrivateMessages] = useState<PrivateMessage[]>([]);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [testConnectionOk, setTestConnectionOk] = useState<boolean>(false);
  const [themeSetting, setThemeSettingState] = useState<string>('dark');

  // Helper utility to sanitize and format phone numbers or emails (Arabic names cannot be used to sign in)
  const formatLoginIdentifier = (input: string): string => {
    let clean = stripInvisibleChars(input).trim();
    // Convert Eastern Arabic numerals (٠-٩) to standard Western Arabic digits (0-9)
    const easternArabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    for (let i = 0; i < 10; i++) {
      clean = clean.replace(new RegExp(easternArabic[i], 'g'), String(i));
    }
    // Remove all inner whitespaces
    clean = clean.replace(/\s+/g, '');

    if (!clean.includes('@')) {
      return `${clean.toLowerCase()}@newphone.com`;
    }
    return clean.toLowerCase();
  };

  // Helper utility to normalize 6-digit passcode (converts Eastern Arabic numerals to Western digits)
  const formatAuthPasscode = (inputCode: string): string => {
    let clean = inputCode.trim();
    const easternArabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    for (let i = 0; i < 10; i++) {
      clean = clean.replace(new RegExp(easternArabic[i], 'g'), String(i));
    }
    return clean;
  };

  // 1. Validate Connection on boot & re-check when internet returns
  useEffect(() => {
    async function testConnection() {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return;
      }
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        setTestConnectionOk(true);
      } catch (error: any) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          if (typeof navigator === 'undefined' || navigator.onLine) {
            console.warn("Firestore connection is currently offline, operating from local persistent cache.");
          }
        }
        // If error contains permission-denied or standard Firestore response, the connection is success
        if (error && (
          error.code === 'permission-denied' || 
          (error.message && !error.message.includes('offline') && !error.message.includes('network'))
        )) {
          setTestConnectionOk(true);
        }
      }
    }
    testConnection();

    if (typeof window !== 'undefined') {
      window.addEventListener('online', testConnection);
      return () => window.removeEventListener('online', testConnection);
    }
  }, []);

  // 2. Auth state observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await fetchUserProfile(user.uid);
      } else {
        setUserProfile(null);
        setPersonalOffers([]);
        setPrivateMessages([]);
        setAuthLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // 2b. Real-time listeners for user-specific Personal Offers & Private Messages
  useEffect(() => {
    if (!currentUser) {
      setPersonalOffers([]);
      setPrivateMessages([]);
      return;
    }

    const offersQuery = query(
      collection(db, 'users', currentUser.uid, 'personal_offers'),
      orderBy('createdAt', 'desc')
    );
    const messagesQuery = query(
      collection(db, 'users', currentUser.uid, 'messages'),
      orderBy('createdAt', 'desc')
    );

    const unsubOffers = onSnapshot(
      offersQuery,
      (snapshot) => {
        const list: PersonalOffer[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<PersonalOffer, 'id'>),
          id: d.id,
        }));
        setPersonalOffers(list);
      },
      (err) => {
        console.warn('Could not listen to personal offers:', err?.code || err?.message);
      }
    );

    const unsubMessages = onSnapshot(
      messagesQuery,
      (snapshot) => {
        const list: PrivateMessage[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<PrivateMessage, 'id'>),
          id: d.id,
        }));
        setPrivateMessages(list);
      },
      (err) => {
        console.warn('Could not listen to private messages:', err?.code || err?.message);
      }
    );

    return () => {
      try { unsubOffers(); } catch {}
      try { unsubMessages(); } catch {}
    };
  }, [currentUser?.uid]);

  // Fetch profile from Firestore with resilient offline/error fallback
  const fetchUserProfile = async (uid: string) => {
    const path = `users/${uid}`;
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data() as UserProfile;
        setUserProfile({
          ...data,
          displayName: data.displayName || auth.currentUser?.displayName || undefined,
          username: data.username || auth.currentUser?.displayName || undefined,
        });
        if (data.themePreference) {
          setThemeSettingState(data.themePreference);
        }
      } else {
        // Fallback or setup profile if auth exists but no doc
        const authName = auth.currentUser?.displayName || undefined;
        const defaultProfile: UserProfile = {
          uid,
          email: auth.currentUser?.email || '',
          ...(authName ? { username: authName, displayName: authName } : {}),
          createdAt: new Date().toISOString(),
          notificationPermission: 'default',
          storagePermission: 'default',
          themePreference: 'dark'
        };
        try {
          await setDoc(doc(db, 'users', uid), defaultProfile, { merge: true });
        } catch (writeErr) {
          console.warn('Non-blocking: could not write profile document directly', writeErr);
        }
        setUserProfile(defaultProfile);
      }
    } catch (error) {
      console.warn('Graceful profile fallback: could not read from users collection', error);
      setUserProfile({
        uid,
        email: auth.currentUser?.email || '',
        createdAt: new Date().toISOString(),
        notificationPermission: 'default',
        storagePermission: 'default',
        themePreference: 'dark'
      });
    } finally {
      setAuthLoading(false);
    }
  };

  // Sign In
  const signIn = async (emailInput: string, code: string) => {
    if (/[\u0600-\u06FF]/.test(emailInput)) {
      const err: any = new Error('Arabic names cannot be used to sign in.');
      err.code = 'auth/invalid-email';
      throw err;
    }
    const sanitizedEmail = formatLoginIdentifier(emailInput);
    const formattedPassword = formatAuthPasscode(code);
    const rawPassword = code.trim();
    try {
      try {
        await signInWithEmailAndPassword(auth, sanitizedEmail, formattedPassword);
      } catch (firstErr: any) {
        // Fallback to raw code in case account was created before the 4-digit system
        if (formattedPassword !== rawPassword && (
          firstErr.code === 'auth/wrong-password' || 
          firstErr.code === 'auth/invalid-credential'
        )) {
          await signInWithEmailAndPassword(auth, sanitizedEmail, rawPassword);
        } else {
          throw firstErr;
        }
      }

      const isAdm = isAdminIdentifier(sanitizedEmail);
      const isPhone = !emailInput.includes('@');
      recordLoginEvent(
        sanitizedEmail,
        isAdm ? 'حساب المدير العام' : isPhone ? 'رقم الهاتف / الاسم السريع' : 'البريد الإلكتروني الرسمي',
        'ناجح'
      );
    } catch (error: any) {
      if (isAdminIdentifier(sanitizedEmail) && (
        error.code === 'auth/user-not-found' || 
        error.code === 'auth/invalid-credential' ||
        error.message?.includes('user-not-found')
      )) {
        try {
          await signUp(sanitizedEmail, code);
          return;
        } catch (signUpErr: any) {
          if (signUpErr.code === 'auth/email-already-in-use') {
            throw error; // Re-throw original credentials error
          }
          if (signUpErr.code === 'auth/operation-not-allowed' || signUpErr.code === 'auth/unauthorized-domain') {
            throw signUpErr;
          }
          console.warn('Auto-registration of admin failed:', signUpErr?.code || signUpErr?.message);
        }
      }
      throw error;
    }
  };

  // Sign Up / Register
  const signUp = async (emailInput: string, code: string, username?: string) => {
    if (/[\u0600-\u06FF]/.test(emailInput)) {
      const err: any = new Error('Arabic names cannot be used as the login identifier.');
      err.code = 'auth/invalid-email';
      throw err;
    }
    const sanitizedEmail = formatLoginIdentifier(emailInput);
    const formattedPassword = formatAuthPasscode(code);
    const resolvedUsername = username?.trim() || '';
    const userCredential = await createUserWithEmailAndPassword(auth, sanitizedEmail, formattedPassword);
    const userRef = doc(db, 'users', userCredential.user.uid);

    if (resolvedUsername) {
      try {
        await updateProfile(userCredential.user, { displayName: resolvedUsername });
      } catch (profileErr) {
        console.warn('Non-blocking: could not update auth displayName:', profileErr);
      }
    }
    
    const newProfile: UserProfile = {
      uid: userCredential.user.uid,
      email: sanitizedEmail,
      ...(resolvedUsername ? { username: resolvedUsername, displayName: resolvedUsername } : {}),
      createdAt: new Date().toISOString(),
      notificationPermission: 'default',
      storagePermission: 'default',
      themePreference: 'dark'
    };

    try {
      await setDoc(userRef, newProfile, { merge: true });
    } catch (firestoreErr) {
      console.warn('Non-blocking user profile document write failure on signUp:', firestoreErr);
    }
    
    setUserProfile(newProfile);
    recordLoginEvent(resolvedUsername || sanitizedEmail, 'تسجيل حساب جديد', 'ناجح');
  };

  // Sign In as Guest (Anonymous)
  const signInAsGuest = async () => {
    await signInAnonymously(auth);
    recordLoginEvent('زائر تجريبي (Guest)', 'رقم الهاتف / الاسم السريع', 'ناجح');
  };

  // Reset Password link
  const resetPassword = async (emailInput: string) => {
    const sanitizedEmail = formatLoginIdentifier(emailInput);
    await sendPasswordResetEmail(auth, sanitizedEmail);
  };

  // Sign Out
  const signOut = async () => {
    setAuthLoading(true);
    try {
      await firebaseSignOut(auth);
      setCurrentUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error('Sign out error', error);
    } finally {
      setAuthLoading(false);
    }
  };

  // Notification Permission Request (إذن الإشعارات)
  const requestNotificationPermission = async (): Promise<boolean> => {
    if (!currentUser) return false;
    let status = 'default';
    
    try {
      status = await nativeRequestNotifPermission();
    } catch (err) {
      console.warn('Notification API error or blocked by Android/iframe', err);
      status = 'denied';
    }

    // Update Firestore
    const path = `users/${currentUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        notificationPermission: status
      });
      setUserProfile((prev) => prev ? { ...prev, notificationPermission: status } : null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }

    return status === 'granted';
  };

  // Storage Permission Request (إذن التخزين المحلي والملفات)
  const requestStoragePermission = async (): Promise<boolean> => {
    if (!currentUser) return false;
    let status = 'default';

    try {
      // Modern Storage persistence checks or localStorage validation
      if (navigator.storage && navigator.storage.persist) {
        const isPersisted = await navigator.storage.persist();
        status = isPersisted ? 'granted' : 'denied';
      } else {
        status = 'accepted_local';
      }
    } catch (err) {
      console.warn('Storage API issue or blocked by sandboxed iframe', err);
      status = 'accepted_local'; // Fallback
    }

    // Update Firestore
    const path = `users/${currentUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        storagePermission: status
      });
      setUserProfile((prev) => prev ? { ...prev, storagePermission: status } : null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }

    return status === 'granted' || status === 'accepted_local';
  };

  // Custom theme changing
  const setThemeSetting = async (theme: string) => {
    setThemeSettingState(theme);
    try {
      localStorage.setItem('newphone_theme_mode', theme);
      document.documentElement.setAttribute('data-theme', theme);
    } catch (e) {
      console.warn(e);
    }
    if (currentUser) {
      const path = `users/${currentUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), {
          themePreference: theme
        });
        setUserProfile((prev) => prev ? { ...prev, themePreference: theme } : null);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  // Name change monthly cooldown (30 days)
  const getNameChangeCooldown = useCallback((): NameChangeCooldownInfo => {
    if (!userProfile?.lastNameChangeAt) {
      return { canChange: true, daysRemaining: 0, nextAvailableDate: null };
    }
    const lastChanged = new Date(userProfile.lastNameChangeAt);
    if (isNaN(lastChanged.getTime())) {
      return { canChange: true, daysRemaining: 0, nextAvailableDate: null };
    }
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const nextAllowedMs = lastChanged.getTime() + thirtyDaysMs;
    const nowMs = Date.now();
    if (nowMs >= nextAllowedMs) {
      return { canChange: true, daysRemaining: 0, nextAvailableDate: null };
    }
    const daysRemaining = Math.ceil((nextAllowedMs - nowMs) / (24 * 60 * 60 * 1000));
    return {
      canChange: false,
      daysRemaining,
      nextAvailableDate: new Date(nextAllowedMs),
    };
  }, [userProfile?.lastNameChangeAt]);

  // Update profile photo (compressed data URL or empty string to remove)
  const updateProfilePhoto = async (photoDataUrl: string) => {
    if (!currentUser) throw new Error('يجب تسجيل الدخول أولاً.');
    if (photoDataUrl) {
      const isValidDataImg = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photoDataUrl);
      const isValidHttps = /^https:\/\/.+/i.test(photoDataUrl);
      if (!isValidDataImg && !isValidHttps) {
        throw new Error('صيغة الصورة غير مدعومة.');
      }
      if (photoDataUrl.length > 350000) {
        throw new Error('حجم الصورة كبير جداً، يرجى اختيار صورة أصغر.');
      }
    }

    const path = `users/${currentUser.uid}`;
    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        { photoURL: photoDataUrl },
        { merge: true }
      );
      setUserProfile((prev) => (prev ? { ...prev, photoURL: photoDataUrl } : prev));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  // Update profile name (once every 30 days)
  const updateProfileName = async (newName: string) => {
    if (!currentUser) throw new Error('يجب تسجيل الدخول أولاً.');
    const trimmed = newName.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      throw new Error('يجب أن يتكون الاسم من حرفين إلى 50 حرفاً.');
    }

    const cooldown = getNameChangeCooldown();
    if (!cooldown.canChange) {
      throw new Error(`يمكنك تعديل الاسم مرة واحدة كل شهر (متبقي ${cooldown.daysRemaining} يوم).`);
    }

    const nowIso = new Date().toISOString();
    const path = `users/${currentUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        displayName: trimmed,
        username: trimmed,
        lastNameChangeAt: nowIso,
        lastNameChangeTs: serverTimestamp(),
      });
      try {
        await updateProfile(currentUser, { displayName: trimmed });
      } catch (authErr) {
        console.warn('Non-blocking auth displayName sync warning:', authErr);
      }
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: trimmed,
              username: trimmed,
              lastNameChangeAt: nowIso,
            }
          : prev
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const markPersonalOfferRead = async (offerId: string) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid, 'personal_offers', offerId), {
        isRead: true,
      });
    } catch (err) {
      console.warn('Could not mark personal offer read:', err);
    }
  };

  const markPrivateMessageRead = async (messageId: string) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid, 'messages', messageId), {
        isRead: true,
      });
    } catch (err) {
      console.warn('Could not mark private message read:', err);
    }
  };

  const markAllPrivateMessagesRead = async () => {
    if (!currentUser) return;
    const unread = privateMessages.filter((m) => !m.isRead);
    await Promise.all(
      unread.map((m) =>
        updateDoc(doc(db, 'users', currentUser.uid, 'messages', m.id), {
          isRead: true,
        }).catch(() => {})
      )
    );
  };

  const contextValue = useMemo(
    () => ({
      currentUser,
      userProfile,
      personalOffers,
      privateMessages,
      authLoading,
      testConnectionOk,
      signIn,
      signUp,
      signInAsGuest,
      signOut,
      resetPassword,
      requestNotificationPermission,
      requestStoragePermission,
      themeSetting,
      setThemeSetting,
      updateProfilePhoto,
      updateProfileName,
      getNameChangeCooldown,
      markPersonalOfferRead,
      markPrivateMessageRead,
      markAllPrivateMessagesRead,
    }),
    [
      currentUser,
      userProfile,
      personalOffers,
      privateMessages,
      authLoading,
      testConnectionOk,
      themeSetting,
      getNameChangeCooldown,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
