/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X, 
  ChevronDown, 
  ChevronLeft,
  Gamepad2, 
  Coins, 
  Smartphone, 
  Share2, 
  ShoppingBag, 
  Home, 
  Layers,
  Phone,
  Store,
  Wrench,
  Cpu,
  Bot,
  Cloud,
  Sparkles,
  Moon,
  Sun,
  Settings,
  User
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SUBCATEGORIES_LABELS } from '../../utils/data';

interface CategoryDesignMeta {
  icon: React.ReactNode;
  containerClass: string;
  chevronClass: string;
}

export const Sidebar: React.FC = React.memo(() => {
  const { sidebarOpen, toggleSidebar, navigateTo, selectedCategory, selectedSubcategory, customSubcategoryLabels, categoriesOrder, toggleAiChat } = useStore();
  const { currentUser, userProfile, personalOffers, privateMessages, signOut } = useAuth();
  const { isDarkMode, openSettingsModal } = useTheme();
  const profileUnreadCount = React.useMemo(
    () =>
      personalOffers.filter((o) => !o.isRead).length +
      privateMessages.filter((m) => !m.isRead).length,
    [personalOffers, privateMessages]
  );
  
  const getSubLabel = (key: string) => customSubcategoryLabels?.[key] || SUBCATEGORIES_LABELS[key] || key;
  
  // States of collapsible accordions
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    currency: false,
    mobile_games: false,
    console_games: false,
    applications: false,
    social_media: false,
  });

  const isDirectCategory = (id: string, hasSub?: boolean) => {
    if (id === 'phone_maintenance' || id === 'phone_software' || id === 'icloud' || id === 'physical') {
      return true;
    }
    return !hasSub;
  };

  const toggleSection = (id: string) => {
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCategoryClick = (catId: string, hasSub: boolean) => {
    if (isDirectCategory(catId, hasSub)) {
      navigateTo('category', catId);
      toggleSidebar(false);
    } else {
      toggleSection(catId);
    }
  };

  const handleSubcategoryClick = (catId: string, subId: string) => {
    navigateTo('category', catId, subId);
    toggleSidebar(false);
  };

  if (!sidebarOpen) return null;

  // Thematic design config for electronic services categories (matching Section 1 design)
  const categoryDesignMeta: Record<string, CategoryDesignMeta> = {
    phone_maintenance: {
      icon: <Wrench size={18} className="text-rose-400" />,
      containerClass: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 border-rose-500/25',
      chevronClass: 'text-rose-400'
    },
    phone_software: {
      icon: <Cpu size={18} className="text-amber-400" />,
      containerClass: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border-amber-500/25',
      chevronClass: 'text-amber-400'
    },
    console_games: {
      icon: <Gamepad2 size={18} className="text-pink-400" />,
      containerClass: 'bg-pink-500/10 hover:bg-pink-500/20 text-pink-200 border-pink-500/25',
      chevronClass: 'text-pink-400'
    },
    social_media: {
      icon: <Share2 size={18} className="text-violet-400" />,
      containerClass: 'bg-violet-500/10 hover:bg-violet-500/20 text-violet-200 border-violet-500/25',
      chevronClass: 'text-violet-400'
    },
    mobile_games: {
      icon: <Smartphone size={18} className="text-emerald-400" />,
      containerClass: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 border-emerald-500/25',
      chevronClass: 'text-emerald-400'
    },
    currency: {
      icon: <Coins size={18} className="text-yellow-400" />,
      containerClass: 'bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-200 border-yellow-500/25',
      chevronClass: 'text-yellow-400'
    },
    applications: {
      icon: <Layers size={18} className="text-sky-400" />,
      containerClass: 'bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 border-sky-500/25',
      chevronClass: 'text-sky-400'
    },
    physical: {
      icon: <ShoppingBag size={18} className="text-orange-400" />,
      containerClass: 'bg-orange-500/10 hover:bg-orange-500/20 text-orange-200 border-orange-500/25',
      chevronClass: 'text-orange-400'
    },
    icloud: {
      icon: <Cloud size={18} className="text-sky-400" />,
      containerClass: 'bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 border-sky-500/25',
      chevronClass: 'text-sky-400'
    }
  };

  return (
    <div id="newphone-sidebar-container" className="fixed inset-0 z-50 flex justify-end">
      
      {/* Backdrop Shadow Overlay */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={() => toggleSidebar(false)}
      />

      {/* Main Drawer Shell */}
      <div 
        id="newphone-sidebar-drawer"
        className="relative flex flex-col w-full max-w-[280px] sm:max-w-xs h-full bg-[#24040d]/95 backdrop-blur-md border-l border-rose-900/30 shadow-2xl overflow-y-auto animate-slide-in-rtl text-slate-100"
      >
        
        {/* Header Drawer Info */}
        <div className="flex items-center justify-between p-3 bg-black/35 border-b border-rose-900/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-amber-400 shadow-md shadow-rose-950/40">
              <Smartphone size={18} className="text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-xs sm:text-sm leading-tight flex items-center gap-1.5">
                <span>متجر نيو فون</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-mono">APP</span>
              </h3>
              <p className="text-[10px] text-rose-300">صيانة، برمجة وعملات رقمية 📱🛠️</p>
            </div>
          </div>
          
          <button
            onClick={() => toggleSidebar(false)}
            className="p-1 text-slate-350 hover:text-white hover:bg-white/8 rounded-lg transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* SECTION 1: Featured & Quick Services (المجموعة الأولى) */}
        <div className="p-2.5 border-b border-white/10 space-y-1.5">
          
          {/* 1. Home Link */}
          <button
            onClick={() => {
              navigateTo('home');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black bg-rose-600/15 hover:bg-rose-600/25 text-rose-200 border border-rose-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Home size={16} className="text-amber-400" />
              <span>الرئيسية نيو فون</span>
            </div>
            <ChevronLeft size={14} className="text-rose-400" />
          </button>

          {/* 1b. Profile Link (بروفايل) */}
          <button
            onClick={() => {
              navigateTo('profile');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 border border-indigo-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2">
              {userProfile?.photoURL ? (
                <img
                  src={userProfile.photoURL}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-4 h-4 rounded-full object-cover border border-amber-400/70"
                />
              ) : (
                <User size={16} className="text-amber-400" />
              )}
              <span>بروفايل</span>
              {profileUnreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black leading-none">
                  {profileUnreadCount}
                </span>
              )}
            </div>
            <ChevronLeft size={14} className="text-indigo-400" />
          </button>

          {/* 2. Discounts Link */}
          <button
            onClick={() => {
              navigateTo('discounts');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🏷️</span>
              <span>خصومات</span>
            </div>
            <ChevronLeft size={14} className="text-rose-400" />
          </button>

          {/* 3. AI Technician Link */}
          <button
            onClick={() => {
              toggleSidebar(false);
              toggleAiChat(true);
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-rose-500/30 text-amber-300 border border-amber-500/30 transition-all shadow-md cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Bot size={16} className="text-amber-400 animate-bounce-slow" />
              <span>فني الصيانة الذكي AI</span>
            </div>
            <ChevronLeft size={14} className="text-amber-400" />
          </button>

          {/* 4. Lucky Wheel (عجلة الحظ لزبائن الصيانة) */}
          <button
            onClick={() => {
              navigateTo('lucky-wheel');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-rose-500/30 text-amber-300 border border-amber-500/30 transition-all shadow-md cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🎡</span>
              <span>عجلة الحظ</span>
            </div>
            <ChevronLeft size={14} className="text-amber-400" />
          </button>

          {/* 5. Stores Link */}
          <button
            onClick={() => {
              navigateTo('stores');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Store size={16} className="text-amber-400" />
              <span>المتاجر المستقلة</span>
            </div>
            <ChevronLeft size={14} className="text-amber-400" />
          </button>

          {/* 6. Contact Link */}
          <button
            onClick={() => {
              navigateTo('contact');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-teal-400 animate-pulse" />
              <span>تواصل معنا</span>
            </div>
            <ChevronLeft size={14} className="text-teal-400" />
          </button>
        </div>

        {/* SECTION 2: Electronic Services Categories (أقسام الخدمات الإلكترونية) - STYLED IDENTICALLY TO SECTION 1 */}
        <div className="flex-1 py-3 px-2.5 space-y-2">
          <div className="px-1.5 pb-0.5 text-[11px] font-black text-rose-300/80 uppercase tracking-wider text-right flex items-center justify-between">
            <span>أقسام الخدمات الإلكترونية</span>
          </div>

          <nav className="space-y-1.5">
            {categoriesOrder.map((section) => {
                const isSelectedCat = selectedCategory === section.id;
                const isSectionOpen = openSections[section.id];
                const meta = categoryDesignMeta[section.id] || {
                  icon: <Layers size={16} className="text-amber-400" />,
                  containerClass: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border-amber-500/25',
                  chevronClass: 'text-amber-400'
                };

                return (
                  <div key={section.id} className="space-y-1">
                    {/* Category Card Header Button - EXACT SAME DESIGN AS SECTION 1 */}
                    <button
                      onClick={() => handleCategoryClick(section.id, section.hasSub)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-right text-xs font-black transition-all shadow-sm border cursor-pointer ${
                        meta.containerClass
                      } ${
                        isSelectedCat && isDirectCategory(section.id, section.hasSub) ? 'ring-2 ring-rose-500/40 shadow-lg' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {meta.icon}
                        <span>{section.label}</span>
                      </div>
                      
                      <span className={meta.chevronClass}>
                        {!isDirectCategory(section.id, section.hasSub) ? (
                          isSectionOpen ? <ChevronDown size={14} /> : <ChevronLeft size={14} />
                        ) : (
                          <ChevronLeft size={14} />
                        )}
                      </span>
                    </button>

                    {/* Subcategories Dropdown Accordion - Matching High Quality Style */}
                    {!isDirectCategory(section.id, section.hasSub) && isSectionOpen && (
                      <div className="mr-2.5 pr-2 border-r-2 border-rose-500/30 space-y-1 pt-0.5 pb-0.5 animate-fadeIn">
                        {section.subs?.map((subId) => {
                          const label = getSubLabel(subId);
                          const isSubSelected = selectedSubcategory === subId;
                          return (
                            <button
                              key={subId}
                              onClick={() => handleSubcategoryClick(section.id, subId)}
                              className={`w-full text-right px-2.5 py-1.5 text-[11px] font-bold rounded-xl transition-all flex items-center justify-between cursor-pointer border ${
                                isSubSelected
                                  ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/50'
                                  : 'bg-black/35 hover:bg-white/10 text-slate-300 hover:text-white border-white/5'
                              }`}
                            >
                              <span>{label}</span>
                              <ChevronLeft size={12} className={isSubSelected ? 'text-white' : 'text-slate-500'} />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
          </nav>
        </div>

        {/* Settings & Dark Mode Quick Button in Sidebar */}
        <div className="p-2.5 bg-black/30 border-t border-white/5">
          <button
            onClick={() => {
              openSettingsModal();
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                {isDarkMode ? <Moon size={14} /> : <Sun size={14} />}
              </div>
              <div className="text-right">
                <span className="text-[11px] font-black block text-white">إعدادات المظهر والوضع الليلي ⚙️</span>
                <span className="text-[9px] text-slate-400">ضبط التباين وراحة العين في الظلام</span>
              </div>
            </div>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${
              isDarkMode 
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' 
                : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
            }`}>
              {isDarkMode ? 'مظلم 🌙' : 'عادي ☀️'}
            </span>
          </button>
        </div>

        {/* Firebase User Profile & Disconnect Session */}
        {currentUser && (
          <div className="p-3 bg-black/45 border-t border-white/10 flex flex-col gap-1.5 mt-auto">
            {['hmdhadi07@gmail.com', 'bomastoore@gmail.com'].includes(currentUser.email?.toLowerCase() || '') && (
              <button
                onClick={() => {
                  navigateTo('admin');
                  toggleSidebar(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-center text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-lg cursor-pointer transition-all active:scale-95 duration-150 border border-amber-400/20 mb-0.5"
              >
                💼 لوحة إدارة نيو فون 📱
              </button>
            )}

            <div className="flex items-center justify-between gap-2 bg-white/5 p-2 rounded-lg border border-white/5">
              <button
                onClick={() => {
                  navigateTo('profile');
                  toggleSidebar(false);
                }}
                className="flex items-center gap-2 min-w-0 flex-1 text-right hover:text-white transition-colors cursor-pointer"
                title="فتح البروفايل"
              >
                {userProfile?.photoURL ? (
                  <img
                    src={userProfile.photoURL}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-7 h-7 rounded-full object-cover border border-amber-400/60 shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <User size={13} />
                  </div>
                )}
                <span className="truncate text-xs font-bold text-slate-200">
                  {userProfile?.username ||
                    userProfile?.displayName ||
                    currentUser.displayName ||
                    (currentUser.email?.startsWith('u_') && currentUser.email?.endsWith('@newphone.com')
                      ? 'عضو نيو فون'
                      : currentUser.email?.endsWith('@newphone.com')
                      ? currentUser.email.replace('@newphone.com', '')
                      : currentUser.email) ||
                    'زائر نيو فون'}
                </span>
              </button>
              <button
                onClick={signOut}
                className="text-[11px] font-black text-rose-400 hover:text-rose-300 hover:underline px-2 py-1 rounded bg-rose-500/10 cursor-pointer shrink-0"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
});
