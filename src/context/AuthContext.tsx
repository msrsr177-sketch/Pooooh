/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocFromServer,
  updateDoc 
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { recordLoginEvent } from '../utils/analyticsHelper';
import { 
  requestNotificationPermission as nativeRequestNotifPermission, 
  getNotificationPermission 
} from '../utils/notificationsHelper';

interface UserProfile {
  uid: string;
  email: string;
  createdAt: string;
  notificationPermission?: string;
  storagePermission?: string;
  themePreference?: string;
}

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  authLoading: boolean;
  testConnectionOk: boolean;
  signIn: (email: string, code: string) => Promise<void>;
  signUp: (email: string, code: string) => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  requestNotificationPermission: () => Promise<boolean>;
  requestStoragePermission: () => Promise<boolean>;
  themeSetting: string;
  setThemeSetting: (theme: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [testConnectionOk, setTestConnectionOk] = useState<boolean>(false);
  const [themeSetting, setThemeSettingState] = useState<string>('dark');

  // Helper utility to sanitize and format arbitrary login names, phone numbers, or emails
  const formatLoginIdentifier = (input: string): string => {
    let clean = input.trim();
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
    return clean;
  };

  // Helper utility to format 4-digit passcode for Firebase Auth >= 6 char requirement
  const formatAuthPasscode = (inputCode: string): string => {
    let clean = inputCode.trim();
    const easternArabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    for (let i = 0; i < 10; i++) {
      clean = clean.replace(new RegExp(easternArabic[i], 'g'), String(i));
    }
    // If the passcode has 4 digits (or less than 6 chars), append consistent suffix so Firebase Auth accepts it
    if (clean.length === 4) {
      return `${clean}#NP26`; // 8 chars, deterministic & meets Firebase Auth >= 6 char requirement
    }
    if (clean.length < 6) {
      return `${clean}__np4pass`;
    }
    return clean;
  };

  // 1. Validate Connection on boot (Critical Constraint)
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        setTestConnectionOk(true);
      } catch (error: any) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. You appear to be offline.");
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
  }, []);

  // 2. Auth state observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await fetchUserProfile(user.uid);
      } else {
        setUserProfile(null);
        setAuthLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // Fetch profile from Firestore with resilient offline/error fallback
  const fetchUserProfile = async (uid: string) => {
    const path = `users/${uid}`;
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data() as UserProfile;
        setUserProfile(data);
        if (data.themePreference) {
          setThemeSettingState(data.themePreference);
        }
      } else {
        // Fallback or setup profile if auth exists but no doc
        const defaultProfile: UserProfile = {
          uid,
          email: auth.currentUser?.email || '',
          createdAt: new Date().toISOString(),
          notificationPermission: 'default',
          storagePermission: 'default',
          themePreference: 'dark'
        };
        try {
          await setDoc(doc(db, 'users', uid), defaultProfile);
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
    setAuthLoading(true);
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

      const isAdm = ['hmdhadi07@gmail.com', 'bomastoore@gmail.com'].includes(sanitizedEmail.toLowerCase());
      const isPhone = !emailInput.includes('@');
      recordLoginEvent(
        sanitizedEmail,
        isAdm ? 'حساب المدير العام' : isPhone ? 'رقم الهاتف / الاسم السريع' : 'البريد الإلكتروني الرسمي',
        'ناجح'
      );
    } catch (error: any) {
      if (['hmdhadi07@gmail.com', 'bomastoore@gmail.com'].includes(sanitizedEmail.toLowerCase()) && (
        error.code === 'auth/user-not-found' || 
        error.code === 'auth/invalid-credential' ||
        error.message?.includes('user-not-found')
      )) {
        try {
          await signUp(sanitizedEmail, code);
          return;
        } catch (signUpErr: any) {
          if (signUpErr.code === 'auth/email-already-in-use') {
            setAuthLoading(false);
            throw error; // Re-throw original credentials error
          }
          console.error('Auto-registration of admin failed:', signUpErr);
        }
      }
      setAuthLoading(false);
      throw error;
    }
  };

  // Sign Up / Register
  const signUp = async (emailInput: string, code: string) => {
    setAuthLoading(true);
    const sanitizedEmail = formatLoginIdentifier(emailInput);
    const formattedPassword = formatAuthPasscode(code);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, sanitizedEmail, formattedPassword);
      const userRef = doc(db, 'users', userCredential.user.uid);
      
      const newProfile: UserProfile = {
        uid: userCredential.user.uid,
        email: sanitizedEmail,
        createdAt: new Date().toISOString(),
        notificationPermission: 'default',
        storagePermission: 'default',
        themePreference: 'dark'
      };

      try {
        await setDoc(userRef, newProfile);
      } catch (firestoreErr) {
        console.warn('Non-blocking user profile document write failure on signUp:', firestoreErr);
      }
      
      setUserProfile(newProfile);
      recordLoginEvent(sanitizedEmail, 'تسجيل حساب جديد', 'ناجح');
    } catch (error) {
      setAuthLoading(false);
      throw error;
    }
  };

  // Sign In as Guest (Anonymous)
  const signInAsGuest = async () => {
    setAuthLoading(true);
    try {
      await signInAnonymously(auth);
      recordLoginEvent('زائر تجريبي (Guest)', 'رقم الهاتف / الاسم السريع', 'ناجح');
    } catch (error) {
      setAuthLoading(false);
      throw error;
    }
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

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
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
        setThemeSetting
      }}
    >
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
