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
  Settings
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

export const Sidebar: React.FC = () => {
  const { sidebarOpen, toggleSidebar, navigateTo, selectedCategory, selectedSubcategory, customSubcategoryLabels, categoriesOrder, toggleAiChat } = useStore();
  const { currentUser, signOut } = useAuth();
  const { isDarkMode, openSettingsModal } = useTheme();
  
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
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity"
        onClick={() => toggleSidebar(false)}
      />

      {/* Main Drawer Shell */}
      <div 
        id="newphone-sidebar-drawer"
        className="relative flex flex-col w-full max-w-xs h-full bg-[#24040d]/95 backdrop-blur-2xl border-l border-rose-900/30 shadow-2xl overflow-y-auto animate-slide-in-rtl text-slate-100"
      >
        
        {/* Header Drawer Info */}
        <div className="flex items-center justify-between p-4 bg-black/35 border-b border-rose-900/30">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-amber-400 shadow-md shadow-rose-950/40">
              <Smartphone size={22} className="text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-sm leading-tight flex items-center gap-1.5">
                <span>متجر نيو فون</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-mono">APP</span>
              </h3>
              <p className="text-[10px] text-rose-300">صيانة، برمجة وعملات رقمية 📱🛠️</p>
            </div>
          </div>
          
          <button
            onClick={() => toggleSidebar(false)}
            className="p-1.5 text-slate-350 hover:text-white hover:bg-white/8 rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* SECTION 1: Featured & Quick Services (المجموعة الأولى) */}
        <div className="p-3 border-b border-white/10 space-y-2">
          
          {/* 1. Home Link */}
          <button
            onClick={() => {
              navigateTo('home');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right text-sm font-black bg-rose-600/15 hover:bg-rose-600/25 text-rose-200 border border-rose-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Home size={18} className="text-amber-400" />
              <span>الرئيسية نيو فون</span>
            </div>
            <ChevronLeft size={16} className="text-rose-400" />
          </button>

          {/* 2. Discounts Link */}
          <button
            onClick={() => {
              navigateTo('discounts');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right text-sm font-black bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-lg">🏷️</span>
              <span>خصومات</span>
            </div>
            <ChevronLeft size={16} className="text-rose-400" />
          </button>

          {/* 3. AI Technician Link */}
          <button
            onClick={() => {
              toggleSidebar(false);
              toggleAiChat(true);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right text-sm font-black bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-rose-500/30 text-amber-300 border border-amber-500/30 transition-all shadow-md cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Bot size={18} className="text-amber-400 animate-bounce-slow" />
              <span>فني الصيانة الذكي AI</span>
            </div>
            <ChevronLeft size={16} className="text-amber-400" />
          </button>

          {/* 4. Lucky Wheel (عجلة الحظ لزبائن الصيانة) */}
          <button
            onClick={() => {
              navigateTo('lucky-wheel');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right text-sm font-black bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-rose-500/30 text-amber-300 border border-amber-500/30 transition-all shadow-md cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-lg">🎡</span>
              <span>عجلة الحظ</span>
            </div>
            <ChevronLeft size={16} className="text-amber-400" />
          </button>

          {/* 5. Stores Link */}
          <button
            onClick={() => {
              navigateTo('stores');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right text-sm font-black bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Store size={18} className="text-amber-400" />
              <span>المتاجر المستقلة</span>
            </div>
            <ChevronLeft size={16} className="text-amber-400" />
          </button>

          {/* 6. Contact Link */}
          <button
            onClick={() => {
              navigateTo('contact');
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right text-sm font-black bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/25 transition-all shadow-sm cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Phone size={18} className="text-teal-400 animate-pulse" />
              <span>تواصل معنا</span>
            </div>
            <ChevronLeft size={16} className="text-teal-400" />
          </button>
        </div>

        {/* SECTION 2: Electronic Services Categories (أقسام الخدمات الإلكترونية) - STYLED IDENTICALLY TO SECTION 1 */}
        <div className="flex-1 py-4 px-3 space-y-2.5">
          <div className="px-2 pb-1 text-xs font-black text-rose-300/80 uppercase tracking-wider text-right flex items-center justify-between">
            <span>أقسام الخدمات الإلكترونية</span>
          </div>

          <nav className="space-y-2">
            {categoriesOrder.map((section) => {
                const isSelectedCat = selectedCategory === section.id;
                const isSectionOpen = openSections[section.id];
                const meta = categoryDesignMeta[section.id] || {
                  icon: <Layers size={18} className="text-amber-400" />,
                  containerClass: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border-amber-500/25',
                  chevronClass: 'text-amber-400'
                };

                return (
                  <div key={section.id} className="space-y-1.5">
                    {/* Category Card Header Button - EXACT SAME DESIGN AS SECTION 1 */}
                    <button
                      onClick={() => handleCategoryClick(section.id, section.hasSub)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right text-sm font-black transition-all shadow-sm border cursor-pointer ${
                        meta.containerClass
                      } ${
                        isSelectedCat && isDirectCategory(section.id, section.hasSub) ? 'ring-2 ring-rose-500/40 shadow-lg' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {meta.icon}
                        <span>{section.label}</span>
                      </div>
                      
                      <span className={meta.chevronClass}>
                        {!isDirectCategory(section.id, section.hasSub) ? (
                          isSectionOpen ? <ChevronDown size={16} /> : <ChevronLeft size={16} />
                        ) : (
                          <ChevronLeft size={16} />
                        )}
                      </span>
                    </button>

                    {/* Subcategories Dropdown Accordion - Matching High Quality Style */}
                    {!isDirectCategory(section.id, section.hasSub) && isSectionOpen && (
                      <div className="mr-3 pr-2 border-r-2 border-rose-500/30 space-y-1.5 pt-1 pb-1 animate-fadeIn">
                        {section.subs?.map((subId) => {
                          const label = getSubLabel(subId);
                          const isSubSelected = selectedSubcategory === subId;
                          return (
                            <button
                              key={subId}
                              onClick={() => handleSubcategoryClick(section.id, subId)}
                              className={`w-full text-right px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-between cursor-pointer border ${
                                isSubSelected
                                  ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-950/50'
                                  : 'bg-black/35 hover:bg-white/10 text-slate-300 hover:text-white border-white/5'
                              }`}
                            >
                              <span>{label}</span>
                              <ChevronLeft size={13} className={isSubSelected ? 'text-white' : 'text-slate-500'} />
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
        <div className="p-3 bg-black/30 border-t border-white/5">
          <button
            onClick={() => {
              openSettingsModal();
              toggleSidebar(false);
            }}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                {isDarkMode ? <Moon size={16} /> : <Sun size={16} />}
              </div>
              <div className="text-right">
                <span className="text-xs font-black block text-white">إعدادات المظهر والوضع الليلي ⚙️</span>
                <span className="text-[10px] text-slate-400">ضبط التباين وراحة العين في الظلام</span>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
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
          <div className="p-4 bg-black/45 border-t border-white/10 flex flex-col gap-2 mt-auto">
            {['hmdhadi07@gmail.com', 'bomastoore@gmail.com'].includes(currentUser.email?.toLowerCase() || '') && (
              <button
                onClick={() => {
                  navigateTo('admin');
                  toggleSidebar(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-center text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-lg cursor-pointer transition-all active:scale-95 duration-150 border border-amber-400/20 mb-1"
              >
                💼 لوحة إدارة نيو فون 📱
              </button>
            )}

            <div className="flex items-center justify-between bg-white/5 p-2 rounded-lg border border-white/5">
              <div className="truncate text-xs font-bold text-slate-300">
                {currentUser.displayName || currentUser.email}
              </div>
              <button
                onClick={signOut}
                className="text-[11px] font-black text-rose-400 hover:text-rose-300 hover:underline px-2 py-1 rounded bg-rose-500/10 cursor-pointer"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
