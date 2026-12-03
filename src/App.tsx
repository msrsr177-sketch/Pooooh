/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { Smartphone, WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { recordAppVisit } from './utils/analyticsHelper';

const lazyWithRetry = <T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) =>
  lazy(async () => {
    try {
      return await importer();
    } catch (firstError) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      try {
        return await importer();
      } catch {
        throw firstError;
      }
    }
  });

// Lazy-loaded Screens & Modals (Code Splitting)
const LoginScreen = lazyWithRetry(() => import('./components/auth/LoginScreen').then(m => ({ default: m.LoginScreen })));
const AiMaintenanceModal = lazyWithRetry(() => import('./components/ui/AiMaintenanceModal').then(m => ({ default: m.AiMaintenanceModal })));
const OffersPopupModal = lazyWithRetry(() => import('./components/ui/OffersPopupModal').then(m => ({ default: m.OffersPopupModal })));
const SettingsModal = lazyWithRetry(() => import('./components/ui/SettingsModal').then(m => ({ default: m.SettingsModal })));
const FirstTimeNotificationPrompt = lazyWithRetry(() => import('./components/ui/FirstTimeNotificationPrompt').then(m => ({ default: m.FirstTimeNotificationPrompt })));

// Lazy-loaded Pages (loaded on demand per route)
const Home = lazyWithRetry(() => import('./pages/Home').then(m => ({ default: m.Home })));
const CategoryDetail = lazyWithRetry(() => import('./pages/CategoryDetail').then(m => ({ default: m.CategoryDetail })));
const Cart = lazyWithRetry(() => import('./pages/Cart').then(m => ({ default: m.Cart })));
const OrderHistory = lazyWithRetry(() => import('./pages/OrderHistory').then(m => ({ default: m.OrderHistory })));
const Admin = lazyWithRetry(() => import('./pages/Admin').then(m => ({ default: m.Admin })));
const ContactUs = lazyWithRetry(() => import('./pages/ContactUs').then(m => ({ default: m.ContactUs })));
const Stores = lazyWithRetry(() => import('./pages/Stores').then(m => ({ default: m.Stores })));
const StoreDetail = lazyWithRetry(() => import('./pages/StoreDetail').then(m => ({ default: m.StoreDetail })));
const Discounts = lazyWithRetry(() => import('./pages/Discounts').then(m => ({ default: m.Discounts })));
const LuckyWheel = lazyWithRetry(() => import('./pages/LuckyWheel').then(m => ({ default: m.LuckyWheel })));
const Profile = lazyWithRetry(() => import('./pages/Profile').then(m => ({ default: m.Profile })));

const PageLoaderFallback: React.FC = () => (
  <div className="min-h-[45vh] flex flex-col items-center justify-center gap-2.5 py-10" dir="rtl">
    <div className="w-9 h-9 rounded-full border-2 border-rose-500/30 border-t-amber-400 animate-spin" />
    <span className="text-xs font-bold text-slate-400">جاري التحميل...</span>
  </div>
);

function StoreAppContent() {
  const {
    activePage,
    isDbQuotaExceeded,
    isAiChatOpen,
    isOnline,
    isSyncingData,
    justReconnectedNotice,
  } = useStore();
  const { isSettingsModalOpen } = useTheme();
  const [hasLoadedAiChat, setHasLoadedAiChat] = React.useState(false);

  React.useEffect(() => {
    if (isAiChatOpen && !hasLoadedAiChat) {
      setHasLoadedAiChat(true);
    }
  }, [isAiChatOpen, hasLoadedAiChat]);

  React.useEffect(() => {
    recordAppVisit();
  }, []);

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

      {!isOnline && (
        <div
          id="offline-mode-banner"
          className="bg-gradient-to-l from-amber-950/90 via-[#2a0a10]/95 to-amber-950/90 border-b border-amber-500/35 py-2 px-3 text-center text-[11px] sm:text-xs font-bold text-amber-200 flex items-center justify-center gap-2 shadow-sm"
          dir="rtl"
        >
          <WifiOff size={14} className="text-amber-400 shrink-0 animate-pulse" />
          <span>أنت تتصفح وضع عدم الاتصال (يتم عرض آخر أسعار محفوظة)</span>
        </div>
      )}

      {isOnline && (isSyncingData || justReconnectedNotice) && (
        <div
          id="online-sync-banner"
          className="bg-gradient-to-l from-emerald-950/90 via-[#052e23]/95 to-emerald-950/90 border-b border-emerald-500/35 py-2 px-3 text-center text-[11px] sm:text-xs font-bold text-emerald-200 flex items-center justify-center gap-2 shadow-sm animate-fade-in"
          dir="rtl"
        >
          {isSyncingData ? (
            <>
              <RefreshCw size={14} className="text-emerald-400 shrink-0 animate-spin" />
              <span>تمت استعادة الاتصال — جاري تحديث أحدث الأسعار والمنتجات...</span>
            </>
          ) : (
            <>
              <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
              <span>تمت استعادة الاتصال وتحديث أحدث الأسعار تلقائياً ✅</span>
            </>
          )}
        </div>
      )}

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

    </div>
  );
}

function AuthenticatedApp() {
  const { currentUser, authLoading } = useAuth();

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
    // Register PWA App Shell Service Worker at '/' alongside OneSignal (isolated under '/push/onesignal/')
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .catch((err) => {
          console.warn('PWA Service Worker registration skipped:', err);
        });

      // Clean up only legacy FCM service worker if previously installed
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((reg) => {
          const scriptUrl =
            reg.active?.scriptURL ||
            reg.waiting?.scriptURL ||
            reg.installing?.scriptURL ||
            '';
          if (scriptUrl.endsWith('/firebase-messaging-sw.js')) {
            reg.unregister().catch(() => {});
          }
        });
      }).catch(() => {});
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

