/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LoginScreen } from './components/auth/LoginScreen';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { Dialog } from './components/ui/Dialog';
import { AiMaintenanceModal } from './components/ui/AiMaintenanceModal';
import { OffersPopupModal } from './components/ui/OffersPopupModal';
import { SettingsModal } from './components/ui/SettingsModal';
import { FirstTimeNotificationPrompt } from './components/ui/FirstTimeNotificationPrompt';
import { requestNotificationPermission } from './utils/notificationsHelper';
import { recordAppVisit } from './utils/analyticsHelper';

// Pages
import { Home } from './pages/Home';
import { CategoryDetail } from './pages/CategoryDetail';
import { Cart } from './pages/Cart';
import { OrderHistory } from './pages/OrderHistory';
import { Admin } from './pages/Admin';
import { ContactUs } from './pages/ContactUs';
import { Stores } from './pages/Stores';
import { StoreDetail } from './pages/StoreDetail';
import { Discounts } from './pages/Discounts';
import { LuckyWheel } from './pages/LuckyWheel';

function StoreAppContent() {
  const { activePage, activeProductDetail, setActiveProductDetail, isDbQuotaExceeded, toggleAiChat } = useStore();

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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActivePage()}
      </main>

      {/* AI Maintenance Technician Modal (الدردشة التفاعلية مع الفني العراقي) */}
      <AiMaintenanceModal />

      {/* Offers & Discounts Popup Modal (لوحة إشعارات العروض والخصومات المنبثقة) */}
      <OffersPopupModal />

      {/* Settings & Dark Mode Modal (نافذة إعدادات المظهر والوضع الليلي) */}
      <SettingsModal />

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
    return <LoginScreen />;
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

    // 2. Register Service Worker for closed-app notifications and background sync
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => {
          console.log('Buma Store Service Worker registered successfully:', reg.scope);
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
          <FirstTimeNotificationPrompt />
        </StoreProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

