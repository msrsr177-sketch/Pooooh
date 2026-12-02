/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Menu, Phone, Store, Percent, Smartphone, Bot, Cloud, Sparkles, Moon, Sun, Settings, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { NotificationsBell } from './NotificationsBell';

export const Header: React.FC = React.memo(() => {
  const { cart, toggleSidebar, activePage, selectedCategory, navigateTo, toggleAiChat, isAiChatOpen } = useStore();
  const { isDarkMode, toggleDarkMode, openSettingsModal } = useTheme();
  const { userProfile, personalOffers, privateMessages } = useAuth();
  const profileUnreadCount = useMemo(
    () =>
      personalOffers.filter((o) => !o.isRead).length +
      privateMessages.filter((m) => !m.isRead).length,
    [personalOffers, privateMessages]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const [animateCart, setAnimateCart] = useState(false);
  const prevTotalRef = useRef(totalCartItems);

  useEffect(() => {
    if (totalCartItems > prevTotalRef.current) {
      setAnimateCart(true);
      const timer = setTimeout(() => setAnimateCart(false), 600);
      return () => clearTimeout(timer);
    }
    prevTotalRef.current = totalCartItems;
  }, [totalCartItems]);

  return (
    <header className="sticky top-0 z-40 bg-[#20030a]/90 backdrop-blur-md border-b border-rose-900/30 shadow-[0_4px_20px_rgba(74,9,23,0.3)] select-none">
      <div className="max-w-6xl mx-auto px-2 sm:px-4 lg:px-6 h-[44px] sm:h-12 flex items-center justify-between gap-1 sm:gap-2">
        
        {/* RIGHT SECTION: Menu Toggle Button */}
        <div className="flex items-center shrink-0">
          <button
            id="sidebar-toggle-button"
            onClick={() => toggleSidebar(true)}
            className="w-8 h-8 flex items-center justify-center text-rose-100 hover:bg-rose-900/30 rounded-lg transition-colors focus:outline-none cursor-pointer"
            aria-label="افتتاح القائمة الجانبية"
          >
            <Menu size={16} />
          </button>
        </div>
        
        {/* CENTER / NAVIGATION BUTTONS: ALL THE EXACT SAME SIZE AND UNIFORM STYLING */}
        <div className="flex-1 flex items-center gap-1 sm:gap-1.5 overflow-x-auto scrollbar-none py-0.5 px-0.5">
          
          {/* 1. New Phone (نيو فون) */}
          <button
            onClick={() => navigateTo('home')}
            className={`h-8 px-2 sm:px-2.5 rounded-lg text-xs font-black transition-colors cursor-pointer border flex items-center justify-center gap-1 shrink-0 whitespace-nowrap active:scale-95 shadow-sm ${
              activePage === 'home'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
                : 'bg-[#280511]/85 text-rose-200/90 border-rose-900/40 hover:bg-rose-900/40 hover:border-rose-500/50 hover:text-white'
            }`}
            title="نيو فون - الرئيسية"
          >
            <Smartphone size={16} className="text-amber-400 shrink-0" />
            <span>نيو فون</span>
          </button>

          {/* 2. AI Maintenance Technician (صيانة AI) */}
          <button
            onClick={() => toggleAiChat(true)}
            className={`h-8 px-2 sm:px-2.5 rounded-lg text-xs font-black transition-colors cursor-pointer border flex items-center justify-center gap-1 shrink-0 whitespace-nowrap active:scale-95 shadow-sm ${
              isAiChatOpen
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
                : 'bg-[#280511]/85 text-rose-200/90 border-rose-900/40 hover:bg-rose-900/40 hover:border-rose-500/50 hover:text-white'
            }`}
            title="دردشة مع فني الصيانة الذكي AI (باللهجة العراقية)"
          >
            <Bot size={16} className="text-amber-400 shrink-0" />
            <span>صيانة AI</span>
          </button>

          {/* 3. Discounts (خصومات) */}
          <button
            onClick={() => navigateTo('discounts')}
            className={`h-8 px-2 sm:px-2.5 rounded-lg text-xs font-black transition-colors cursor-pointer border flex items-center justify-center gap-1 shrink-0 whitespace-nowrap active:scale-95 shadow-sm ${
              activePage === 'discounts'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
                : 'bg-[#280511]/85 text-rose-200/90 border-rose-900/40 hover:bg-rose-900/40 hover:border-rose-500/50 hover:text-white'
            }`}
            title="خصومات وتخفيضات"
          >
            <Percent size={16} className="text-rose-400 shrink-0" />
            <span>خصومات</span>
          </button>

          {/* 4. Lucky Wheel (عجلة الحظ) */}
          <button
            onClick={() => navigateTo('lucky-wheel')}
            className={`h-8 px-2 sm:px-2.5 rounded-lg text-xs font-black transition-colors cursor-pointer border flex items-center justify-center gap-1 shrink-0 whitespace-nowrap active:scale-95 shadow-sm ${
              activePage === 'lucky-wheel'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
                : 'bg-[#280511]/85 text-rose-200/90 border-rose-900/40 hover:bg-rose-900/40 hover:border-rose-500/50 hover:text-white'
            }`}
            title="عجلة الحظ لزبائن الصيانة - هدايا وجوائز"
          >
            <Sparkles size={16} className="text-amber-400 shrink-0" />
            <span>عجلة الحظ</span>
          </button>

          {/* 5. Stores (المتاجر) */}
          <button
            onClick={() => navigateTo('stores')}
            className={`h-8 px-2 sm:px-2.5 rounded-lg text-xs font-black transition-colors cursor-pointer border flex items-center justify-center gap-1 shrink-0 whitespace-nowrap active:scale-95 shadow-sm ${
              activePage === 'stores' || activePage === 'store-detail'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
                : 'bg-[#280511]/85 text-rose-200/90 border-rose-900/40 hover:bg-rose-900/40 hover:border-rose-500/50 hover:text-white'
            }`}
            title="المتاجر المستقلة"
          >
            <Store size={16} className="text-amber-400 shrink-0" />
            <span>المتاجر</span>
          </button>

          {/* 6. Contact (تواصل معنا) */}
          <button
            onClick={() => navigateTo('contact')}
            className={`h-8 px-2 sm:px-2.5 rounded-lg text-xs font-black transition-colors cursor-pointer border flex items-center justify-center gap-1 shrink-0 whitespace-nowrap active:scale-95 shadow-sm ${
              activePage === 'contact'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
                : 'bg-[#280511]/85 text-rose-200/90 border-rose-900/40 hover:bg-rose-900/40 hover:border-rose-500/50 hover:text-white'
            }`}
            title="تواصل معنا"
          >
            <Phone size={16} className="text-teal-400 shrink-0" />
            <span>تواصل معنا</span>
          </button>

          {/* 7. Profile (بروفايل) */}
          <button
            id="header-profile-nav-button"
            onClick={() => navigateTo('profile')}
            className={`relative h-8 px-2 sm:px-2.5 rounded-lg text-xs font-black transition-colors cursor-pointer border flex items-center justify-center gap-1 shrink-0 whitespace-nowrap active:scale-95 shadow-sm ${
              activePage === 'profile'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/60'
                : 'bg-[#280511]/85 text-rose-200/90 border-rose-900/40 hover:bg-rose-900/40 hover:border-rose-500/50 hover:text-white'
            }`}
            title="بروفايل - معلوماتي، العروض الشخصية والرسائل الخاصة"
          >
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt=""
                decoding="async"
                className="w-4 h-4 rounded-full object-cover border border-amber-400/70 shrink-0"
              />
            ) : (
              <User size={16} className="text-amber-400 shrink-0" />
            )}
            <span>بروفايل</span>
            {profileUnreadCount > 0 && (
              <span className="min-w-[15px] h-[15px] px-1 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center leading-none">
                {profileUnreadCount > 9 ? '9+' : profileUnreadCount}
              </span>
            )}
          </button>

        </div>

        {/* LEFT SECTION: Settings Modal Trigger, Quick Dark Mode Toggle, and Notifications Bell */}
        <div className="flex items-center gap-1 shrink-0">
          
          {/* Quick Dark Mode Manual Toggle */}
          <button
            id="quick-dark-mode-toggle"
            onClick={toggleDarkMode}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors border cursor-pointer active:scale-90 ${
              isDarkMode 
                ? 'bg-indigo-950/60 hover:bg-indigo-900/80 text-amber-400 border-indigo-500/40 shadow-sm shadow-indigo-950/50' 
                : 'bg-rose-950/40 hover:bg-rose-900/60 text-rose-200 border-rose-900/40 hover:text-white'
            }`}
            title={isDarkMode ? 'الوضع الليلي مفعّل (انقر للتبديل للعادي)' : 'تفعيل الوضع الليلي (Dark Mode)'}
            aria-label="تبديل الوضع الليلي"
          >
            {isDarkMode ? (
              <Moon size={16} className="animate-pulse-slow text-amber-400" />
            ) : (
              <Sun size={16} className="text-amber-400 hover:rotate-45 transition-transform" />
            )}
          </button>

          {/* Settings Modal Button */}
          <button
            id="open-settings-modal-button"
            onClick={openSettingsModal}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-rose-200 hover:text-white border border-white/10 transition-colors cursor-pointer active:scale-90"
            title="إعدادات المظهر والوضع الليلي (Dark Mode) وراحة العين"
            aria-label="إعدادات المظهر وراحة العين"
          >
            <Settings size={16} className="hover:rotate-45 transition-transform" />
          </button>

          {/* Notifications Bell */}
          <NotificationsBell />
        </div>

      </div>
    </header>
  );
});
