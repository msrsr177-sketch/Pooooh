/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { requestNotificationPermission } from './utils/notificationsHelper';
import { recordAppVisit } from './utils/analyticsHelper';
import {
  subscribeForegroundMessages,
  syncCachedFcmTokenForUser,
  ForegroundPushPayload,
} from './utils/fcmService';
import { ForegroundPushToast } from './components/ui/ForegroundPushToast';

// Lazy-loaded Screens & Modals (Code Splitting)
const LoginScreen = lazy(() => import('./components/auth/LoginScreen').then(m => ({ default: m.LoginScreen })));
const AiMaintenanceModal = lazy(() => import('./components/ui/AiMaintenanceModal').then(m => ({ default: m.AiMaintenanceModal })));
const OffersPopupModal = lazy(() => import('./components/ui/OffersPopupModal').then(m => ({ default: m.OffersPopupModal })));
const SettingsModal = lazy(() => import('./components/ui/SettingsModal').then(m => ({ default: m.SettingsModal })));
const FirstTimeNotificationPrompt = lazy(() => import('./components/ui/FirstTimeNotificationPrompt').then(m => ({ default: m.FirstTimeNotificationPrompt })));

// Lazy-loaded Pages (loaded on demand per route)
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const CategoryDetail = lazy(() => import('./pages/CategoryDetail').then(m => ({ default: m.CategoryDetail })));
const Cart = lazy(() => import('./pages/Cart').then(m => ({ default: m.Cart })));
const OrderHistory = lazy(() => import('./pages/OrderHistory').then(m => ({ default: m.OrderHistory })));
const Admin = lazy(() => import('./pages/Admin').then(m => ({ default: m.Admin })));
const ContactUs = lazy(() => import('./pages/ContactUs').then(m => ({ default: m.ContactUs })));
const Stores = lazy(() => import('./pages/Stores').then(m => ({ default: m.Stores })));
const StoreDetail = lazy(() => import('./pages/StoreDetail').then(m => ({ default: m.StoreDetail })));
const Discounts = lazy(() => import('./pages/Discounts').then(m => ({ default: m.Discounts })));
const LuckyWheel = lazy(() => import('./pages/LuckyWheel').then(m => ({ default: m.LuckyWheel })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));

const PageLoaderFallback: React.FC = () => (
  <div className="min-h-[45vh] flex flex-col items-center justify-center gap-2.5 py-10" dir="rtl">
    <div className="w-9 h-9 rounded-full border-2 border-rose-500/30 border-t-amber-400 animate-spin" />
    <span className="text-xs font-bold text-slate-400">جاري التحميل...</span>
  </div>
);

function StoreAppContent() {
  const { activePage, isDbQuotaExceeded, isAiChatOpen, navigateTo, setActiveProductDetail, products } = useStore();
  const { isSettingsModalOpen } = useTheme();
  const [hasLoadedAiChat, setHasLoadedAiChat] = React.useState(false);
  const [foregroundToast, setForegroundToast] = React.useState<ForegroundPushPayload | null>(null);

  React.useEffect(() => {
    if (isAiChatOpen && !hasLoadedAiChat) {
      setHasLoadedAiChat(true);
    }
  }, [isAiChatOpen, hasLoadedAiChat]);

  React.useEffect(() => {
    recordAppVisit();
  }, []);

  React.useEffect(() => {
    let unsubscribe = () => {};
    let dismissTimer: ReturnType<typeof setTimeout> | undefined;

    subscribeForegroundMessages((payload) => {
      setForegroundToast(payload);
      if (dismissTimer) clearTimeout(dismissTimer);
      dismissTimer = setTimeout(() => {
        setForegroundToast(null);
      }, 6500);
    }).then((unsub) => {
      unsubscribe = unsub;
    });

    return () => {
      if (dismissTimer) clearTimeout(dismissTimer);
      unsubscribe();
    };
  }, []);

  const handleForegroundToastAction = React.useCallback((msg: ForegroundPushPayload) => {
    if (msg.productId) {
      const found = products.find((p) => p.id === msg.productId);
      if (found) {
        setActiveProductDetail(found);
        return;
      }
    }
    if (msg.category) {
      navigateTo('category', msg.category);
    }
  }, [products, setActiveProductDetail, navigateTo]);

  const renderActivePage = () => {
    switch (activePage) {
      case 'home':
        return <Home />;
      case 'category':
        return <CategoryDetail />;
      case 'discounts':
        return <Discounts />;
      case 'lucky-wheel':
        return <LuckyWheel />;
      case 'cart':
        return <Cart />;
      case 'history':
        return <OrderHistory />;
      case 'admin':
        return <Admin />;
      case 'contact':
        return <ContactUs />;
      case 'stores':
        return <Stores />;
      case 'store-detail':
        return <StoreDetail />;
      case 'profile':
        return <Profile />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-100 font-sans antialiased text-right">
      
      {/* Top Header */}
      <Header />

      {isDbQuotaExceeded && (
        <div id="quota-exceeded-notice" className="bg-gradient-to-l from-amber-500/10 to-yellow-500/10 border-b border-amber-500/20 py-2.5 px-4 text-center text-xs font-black text-amber-500 flex items-center justify-center gap-2 animate-pulse-slow" dir="rtl">
          <span>⚡ الوضع المحلي النشط: المتجر يعمل بنظام حفظ البيانات الذاتي (Offline Survival System) لضمان استمرارية عرض المنتجات والشراء بنجاح!</span>
        </div>
      )}

      {/* Sliding Collapsible Sidebar Drawer */}
      <Sidebar />

      {/* Main Container Wrapper */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-2 sm:px-5 lg:px-6 py-2 sm:py-4">
        <Suspense fallback={<PageLoaderFallback />}>
          {renderActivePage()}
        </Suspense>
      </main>

      {/* AI Maintenance Technician Modal (loaded only after first open) */}
      {hasLoadedAiChat && (
        <Suspense fallback={null}>
          <AiMaintenanceModal />
        </Suspense>
      )}

      {/* Offers & Discounts Popup Modal */}
      <Suspense fallback={null}>
        <OffersPopupModal />
      </Suspense>

      {/* Settings & Dark Mode Modal (loaded on demand) */}
      {isSettingsModalOpen && (
        <Suspense fallback={null}>
          <SettingsModal />
        </Suspense>
      )}

      {/* Custom footer */}
      <Footer />

      {/* Foreground FCM Push Notification Toast */}
      <ForegroundPushToast
        message={foregroundToast}
        onClose={() => setForegroundToast(null)}
        onAction={handleForegroundToastAction}
      />

    </div>
  );
}

function AuthenticatedApp() {
  const { currentUser, authLoading } = useAuth();

  React.useEffect(() => {
    syncCachedFcmTokenForUser(currentUser?.uid);
  }, [currentUser?.uid]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#030514]">
        <div className="text-center space-y-4">
          <motion.div
            animate={{ 
              y: [0, -8, 0],
              rotate: [-5, 5, -5],
              scale: [1, 1.06, 1]
            }}
            transition={{ 
              duration: 2.8, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="w-20 h-20 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto shadow-2xl shadow-rose-950/50"
          >
            <Smartphone size={38} className="text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]" />
          </motion.div>
          <p className="text-sm font-bold text-slate-300">جاري تحميل نيو فون...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Suspense fallback={<PageLoaderFallback />}>
        <LoginScreen />
      </Suspense>
    );
  }

  return <StoreAppContent />;
}

export default function App() {
  React.useEffect(() => {
    // 1. Request notifications and native audio/vibration permissions immediately on mount
    requestNotificationPermission().then((status) => {
      console.log('Notification permission status on mount:', status);
    }).catch((err) => {
      console.error('Failed to request notification permission:', err);
    });

    // 2. Register PWA Service Worker under explicit '/' scope so it never conflicts
    // with FCM Service Worker (/firebase-messaging-sw.js on '/firebase-cloud-messaging-push-scope')
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' })
        .then((reg) => {
          console.log('PWA Service Worker registered successfully:', reg.scope);
        })
        .catch((err) => {
          console.error('Service Worker registration failed:', err);
        });
    }
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <StoreProvider>
          <AuthenticatedApp />
          <Suspense fallback={null}>
            <FirstTimeNotificationPrompt />
          </Suspense>
        </StoreProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

