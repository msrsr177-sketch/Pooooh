/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Gamepad2, 
  Coins, 
  Smartphone, 
  Share2, 
  Code2, 
  Megaphone, 
  Palette, 
  ShoppingBag, 
  Tv, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Clock,
  ArrowLeft,
  Gamepad,
  Star,
  Layers,
  Trophy,
  Gift,
  Heart,
  Lock,
  Settings,
  X,
  BellRing,
  Info,
  Wrench,
  Cpu,
  Percent,
  Flame,
  Tag,
  Cloud
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Combobox } from '../components/ui/Combobox';
import { LazyImage } from '../components/ui/LazyImage';
import { 
  isNativePlatform, 
  getNotificationPermission, 
  requestNotificationPermission as nativeRequestNotif, 
  showLocalNotification,
  openNativeAppSettings 
} from '../utils/notificationsHelper';

// Icon resolver helper for customizable quick navigation tabs
const resolveTabIcon = (iconName?: string) => {
  switch (iconName) {
    case 'Wrench': return <Wrench className="w-4 h-4 text-rose-400" />;
    case 'Cpu': return <Cpu className="w-4 h-4 text-amber-400" />;
    case 'Gamepad': return <Gamepad className="w-4 h-4 text-amber-500" />;
    case 'Gamepad2': return <Gamepad2 className="w-4 h-4 text-amber-500" />;
    case 'Coins': return <Coins className="w-4 h-4 text-amber-500" />;
    case 'Smartphone': return <Smartphone className="w-4 h-4 text-amber-500" />;
    case 'Share2': return <Share2 className="w-4 h-4 text-amber-500" />;
    case 'Tv': return <Tv className="w-4 h-4 text-amber-500" />;
    case 'Sparkles': return <Sparkles className="w-4 h-4 text-amber-500" />;
    case 'Star': return <Star className="w-4 h-4 text-amber-500" />;
    case 'Layers': return <Layers className="w-4 h-4 text-amber-500" />;
    case 'Trophy': return <Trophy className="w-4 h-4 text-amber-500" />;
    case 'Gift': return <Gift className="w-4 h-4 text-amber-500" />;
    case 'Heart': return <Heart className="w-4 h-4 text-amber-500" />;
    case 'ShoppingBag': return <ShoppingBag className="w-4 h-4 text-amber-500" />;
    case 'Cloud': return <Cloud className="w-4 h-4 text-sky-400" />;
    default: return <Wrench className="w-4 h-4 text-rose-400" />;
  }
};

export const Home: React.FC = () => {
  const { navigateTo, adBanners, products, featuredAdProductId, setActiveProductDetail, footerConfig } = useStore();
  
  const featuredProduct = products.find(p => p.id === featuredAdProductId && !p.storeId);

  // Categorize banners based on isMiniCard property
  const sliderBanners = adBanners.filter(ad => ad.isMiniCard !== true);
  const miniCardBanners = adBanners.filter(ad => ad.isMiniCard === true);

  const activeSliderBanners = sliderBanners.length > 0 ? sliderBanners : adBanners;

  // Carousel State for Ads ("شاشه تظهر في الاعلانات")
  const [currentAdIdx, setCurrentAdIdx] = useState<number>(0);

  // Notification states
  const [notifPermission, setNotifPermission] = useState<string>('default');
  const [showNotifBanner, setShowNotifBanner] = useState<boolean>(false);
  const [isInIframe, setIsInIframe] = useState<boolean>(false);
  const [showNotifGuidanceModal, setShowNotifGuidanceModal] = useState<boolean>(false);
  const [notifDebugMsg, setNotifDebugMsg] = useState<string>('');

  // Reset index if the length of activeSliderBanners changes
  useEffect(() => {
    setCurrentAdIdx(0);
  }, [activeSliderBanners.length]);

  // Auto-scroll ads every 5 seconds
  useEffect(() => {
    if (activeSliderBanners.length === 0) return;
    const timer = setInterval(() => {
      setCurrentAdIdx((prev) => (prev + 1) % activeSliderBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeSliderBanners.length]);

  // Check and automatic prompt for notifications on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isFrame = window.self !== window.top && !isNativePlatform();
      setIsInIframe(isFrame);

      const initPermissions = async () => {
        const perm = await getNotificationPermission();
        setNotifPermission(perm);
        
        // Show banner always if not granted
        if (perm !== 'granted') {
          setShowNotifBanner(true);
        }

        // Auto request on load (if supported, not granted, and not in blocked iframe)
        if (perm === 'default' && !isFrame) {
          try {
            const status = await nativeRequestNotif();
            setNotifPermission(status);
            if (status === 'granted') {
              setShowNotifBanner(false);
              showLocalNotification("📱 أهلاً بك في نيو فون!", "تم تفعيل الإشعار التلقائي بنجاح! ستصلك أحدث العروض والخصومات فورياً ⚡");
            }
          } catch (err) {
            console.warn('Auto request blocked or failed:', err);
          }
        }
      };

      initPermissions();
    }
  }, []);

  const handleRequestNotifPermission = async () => {
    if (typeof window === 'undefined') return;

    if (isInIframe) {
      setShowNotifGuidanceModal(true);
      return;
    }

    // Direct redirection logic if on APK platform
    if (isNativePlatform()) {
      const currentPerm = await getNotificationPermission();
      
      // If user has already blocked notifications in app settings, Android locks the runtime dialog.
      // Launch settings directly or open instructions.
      if (currentPerm === 'denied') {
        const opened = openNativeAppSettings();
        if (!opened) {
          setShowNotifGuidanceModal(true);
        }
        return;
      }

      try {
        const res = await nativeRequestNotif();
        setNotifPermission(res);
        if (res === 'granted') {
          setShowNotifBanner(false);
          showLocalNotification("📱 نيو فون - تم التفعيل!", "تهانينا! الإشعارات نشطة الآن لاستقبال العروض والشحنات في ثوانٍ معدودة. 🎉");
        } else {
          // If denied, trigger application details settings page directly
          const opened = openNativeAppSettings();
          if (!opened) {
            setShowNotifGuidanceModal(true);
          }
        }
      } catch (err) {
        console.error('Capacitor notifications request failed:', err);
        const opened = openNativeAppSettings();
        if (!opened) {
          setShowNotifGuidanceModal(true);
        }
      }
      return;
    }

    // Fallback for standard browsers
    try {
      const res = await nativeRequestNotif();
      setNotifPermission(res);
      if (res === 'granted') {
        setShowNotifBanner(false);
        showLocalNotification("📱 نيو فون - تم التفعيل!", "تهانينا! الإشعارات نشطة الآن لاستقبال العروض والشحنات في ثوانٍ معدودة. 🎉");
      } else {
        // If denied or cancelled, trigger the visual guidance steps modal directly
        setShowNotifGuidanceModal(true);
      }
    } catch (err) {
      console.error('Permission request failed:', err);
      setShowNotifGuidanceModal(true);
    }
  };

  const handlePrevAd = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (activeSliderBanners.length === 0) return;
    setCurrentAdIdx((prev) => (prev - 1 + activeSliderBanners.length) % activeSliderBanners.length);
  };

  const handleNextAd = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (activeSliderBanners.length === 0) return;
    setCurrentAdIdx((prev) => (prev + 1) % activeSliderBanners.length);
  };

  // Map category code to human description & icons in Arabic for the bento grid
  const categoryMetas: Record<string, { desc: string; icon: React.ReactNode; color: string }> = {
    phone_maintenance: {
      desc: 'تبديل شاشات OLED وAMOLED أصلية، بطاريات بضمان 100%، صيانة الآي سي والشحن، والكاميرات',
      icon: <Wrench size={28} />,
      color: 'from-rose-500/20 to-red-600/5'
    },
    phone_software: {
      desc: 'فك شفرات، تخطي حماية FRP وحسابات جوجل، إصلاح مشاكل البوت لوب وتفليش وتحديث النظام',
      icon: <Cpu size={28} />,
      color: 'from-amber-500/20 to-rose-600/5'
    },
    icloud: {
      desc: 'إنشاء وتوثيق حسابات أيكلود رسمية ومحمية مع ضمان الأمان والثقة الكاملة بسعر رمزي 10,000 د.ع فقط',
      icon: <Cloud size={28} />,
      color: 'from-sky-500/20 to-blue-600/5'
    },
    currency: {
      desc: 'شحن رصيد USDT تيثر، بطاقات بايننس Binance، ومحافظ إلكترونية بأفضل أسعار الصرف',
      icon: <Coins size={28} />,
      color: 'from-amber-500/20 to-yellow-600/5'
    },
    mobile_games: {
      desc: 'شحن شدات ببجي، كوينز بيس، جواهر فري فاير، وبطاقات بلايستيشن واكس بوكس',
      icon: <Smartphone size={28} />,
      color: 'from-pink-500/20 to-rose-500/5'
    },
    console_games: {
      desc: 'شحن بطاقات وحسابات بلايستيشن واكس بوكس وبي سي مع تسليم فوري وتلقائي',
      icon: <Gamepad2 size={28} />,
      color: 'from-purple-500/20 to-pink-500/5'
    },
    applications: {
      desc: 'اشتراكات بريميوم نتفلكس UHD، تيليجرام برو، تود بلس، يوتيوب عائلي، وكانفا وسالت بلس',
      icon: <Layers size={28} />,
      color: 'from-blue-500/20 to-sky-500/5'
    },
    social_media: {
      desc: 'ترقية متابعين تيك توك وانستغرام وتويتر مع ميزات بيع وشراء حسابات موثقة جاهزة للأرباح',
      icon: <Share2 size={28} />,
      color: 'from-violet-500/20 to-purple-500/5'
    },
    physical: {
      desc: 'توصيل مستلزمات وبابا ديركم لسماعات الألعاب، أيادي التحكم الاحترافية والملحقات الهامة',
      icon: <ShoppingBag size={28} />,
      color: 'from-amber-600/20 to-orange-600/5'
    }
  };

  return (
    <div id="newphone-home-view" className="space-y-10 pb-16 text-right text-slate-100">

      {/* SECTION 1: ADS CAROUSEL ("شاشه تظهر في الاعلانات") */}
      <section id="ads-carousel-section" className="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-rose-900/30 shadow-[0_10px_40px_rgba(74,9,23,0.5)]">
        <div 
          className="relative h-64 sm:h-80 md:h-[450px] bg-[#180208] overflow-hidden select-none cursor-pointer"
          onClick={() => {
            const currentAd = activeSliderBanners[currentAdIdx];
            if (currentAd) {
              navigateTo('category', currentAd.categoryLink);
            }
          }}
        >
          
          {activeSliderBanners.map((ad, idx) => (
            <div
              key={ad.id}
              className={`absolute inset-0 w-full h-full transition-all duration-750 ease-in-out transform ${
                idx === currentAdIdx 
                  ? 'opacity-100 translate-x-0 scale-100' 
                  : 'opacity-0 translate-x-full scale-95 pointer-events-none'
              }`}
            >
              <LazyImage
                src={ad.image}
                alt={ad.title}
                className="w-full h-full object-cover opacity-60 object-center filter brightness-[0.85] contrast-[1.05]"
              />
              
              {/* Overlay content positioned RTL with custom glass styling */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#140106]/95 via-[#2b0511]/70 to-transparent flex flex-col justify-center px-6 sm:px-12 md:px-20 text-white space-y-3 md:space-y-4">
                <span className="inline-flex self-start px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 font-extrabold text-[10px] md:text-xs uppercase tracking-wider">
                  عرض خاص نيو فون 📱
                </span>
                <h2 className="text-xl sm:text-2xl md:text-4xl font-extrabold leading-tight max-w-xl md:tracking-tight font-sans text-rose-100">
                  {ad.title}
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-rose-200/80 line-clamp-2 max-w-lg leading-relaxed font-medium">
                  {ad.description}
                </p>
                {/* Visual click hint */}
                <div className="text-[10px] text-amber-400 font-bold flex items-center gap-1">
                  <span>اضغط في أي مكان لطلب الخدمة والتنفيذ الفوري ⚡</span>
                </div>
              </div>
            </div>
          ))}

          {/* Indicator Dot indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-y-1/2 flex items-center gap-2 transform -translate-x-1/2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-rose-500/20 z-20">
            {activeSliderBanners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentAdIdx(idx);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === currentAdIdx ? 'w-5 bg-rose-500' : 'w-1.5 bg-white/30'
                }`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* NOTIFICATION PERMISSION BANNER */}
      {showNotifBanner && (
        <div 
          id="newphone-notification-banner" 
          className="relative overflow-hidden rounded-2xl md:rounded-3xl p-4 sm:p-5 bg-gradient-to-l from-[#3b0615] via-[#24040e] to-[#140207] border border-rose-500/30 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in"
          dir="rtl"
        >
          {/* Accent glow background */}
          <div className="absolute top-0 right-0 w-48 h-12 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-start gap-3.5 text-right relative z-10">
            <div className="p-3 bg-rose-500/20 text-rose-300 rounded-2xl shrink-0 mt-0.5 animate-bounce border border-rose-500/30">
              <Megaphone size={22} className="text-rose-400" />
            </div>
            <div className="space-y-1">
              <h4 className="text-white text-xs sm:text-sm font-black flex items-center gap-1.5">
                <span>تفعيل الإشعارات الفورية نيو فون 📱🔔</span>
              </h4>
              <p className="text-xs text-rose-200/80 leading-relaxed font-semibold max-w-2xl">
                احصل على تنبيهات فورية لتحديثات صيانة جهازك، أكواد السوفتوير، أسعار صرف USDT الحصرية، وسرعة إنجاز طلباتك في نيو فون مباشرة!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 relative z-10 w-full sm:w-auto shrink-0 self-center justify-end sm:justify-start">
            <button
              onClick={handleRequestNotifPermission}
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-black rounded-xl cursor-pointer shadow-lg hover:shadow-rose-500/25 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Settings size={14} className="animate-spin-slow" />
              <span>تفعيل وضبط الإشعارات اﻵن ⚙️🔔</span>
            </button>
          </div>
        </div>
      )}

      {/* 5 CUSTOM HIGHLY POLISHED INTERACTIVE QUICK TABS */}
      <div 
        id="quick-custom-tabs-container" 
        className="w-full select-none text-right my-3"
        dir="rtl"
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {[
            {
              name: footerConfig?.tab1_name || 'صيانة الهواتف',
              catId: footerConfig?.tab1_catId || 'phone_maintenance',
              subId: footerConfig?.tab1_subId || '',
              icon: resolveTabIcon(footerConfig?.tab1_icon || 'Wrench')
            },
            {
              name: footerConfig?.tab2_name || 'برمجة وسوفتوير',
              catId: footerConfig?.tab2_catId || 'phone_software',
              subId: footerConfig?.tab2_subId || '',
              icon: resolveTabIcon(footerConfig?.tab2_icon || 'Cpu')
            },
            {
              name: footerConfig?.tab3_name || 'العملات الرقمية',
              catId: footerConfig?.tab3_catId || 'currency',
              subId: footerConfig?.tab3_subId || '',
              icon: resolveTabIcon(footerConfig?.tab3_icon || 'Coins')
            },
            {
              name: footerConfig?.tab4_name || 'ألعاب الموبايل',
              catId: footerConfig?.tab4_catId || 'mobile_games',
              subId: footerConfig?.tab4_subId || '',
              icon: resolveTabIcon(footerConfig?.tab4_icon || 'Smartphone')
            },
            {
              name: footerConfig?.tab5_name || 'تطبيقات بريميوم',
              catId: footerConfig?.tab5_catId || 'applications',
              subId: footerConfig?.tab5_subId || '',
              icon: resolveTabIcon(footerConfig?.tab5_icon || 'Layers')
            },
            {
              name: 'خدمات أيكلود',
              catId: 'icloud',
              subId: '',
              icon: resolveTabIcon('Cloud')
            },
            {
              name: 'عجلة الحظ 🎡',
              catId: 'lucky-wheel',
              subId: '',
              isSpecialPage: true,
              icon: <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            }
          ].map((tab, idx) => {
            if (!tab.name) return null;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if ((tab as any).isSpecialPage) {
                    navigateTo(tab.catId);
                  } else if (tab.subId) {
                    navigateTo('category', tab.catId, tab.subId);
                  } else {
                    navigateTo('category', tab.catId || 'all');
                  }
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all border shrink-0 cursor-pointer bg-[#24040e]/60 text-rose-200/90 border-rose-900/30 hover:bg-rose-900/40 hover:border-rose-400/40 hover:text-white flex items-center gap-2 duration-200 active:scale-95 shadow-sm"
              >
                <span className="shrink-0">
                  {tab.icon}
                </span>
                <span className="truncate">{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION: LUCKY WHEEL PROMOTION BANNER (عجلة الحظ لزبائن نيو فون) */}
      <section 
        id="lucky-wheel-home-banner" 
        onClick={() => navigateTo('lucky-wheel')}
        className="relative overflow-hidden rounded-3xl border-2 border-amber-500/40 bg-gradient-to-r from-[#2c0515]/95 via-[#38081a]/95 to-[#1c030c]/95 p-4 sm:p-6 shadow-[0_0_30px_rgba(245,158,11,0.2)] cursor-pointer group hover:border-amber-400 transition-all duration-300"
        dir="rtl"
      >
        <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-44 h-44 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-right">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-rose-600 to-amber-500 p-0.5 shadow-xl shrink-0 group-hover:scale-105 transition-transform">
              <div className="w-full h-full rounded-2xl bg-[#1b030a] flex items-center justify-center text-2xl sm:text-3xl">
                🎡
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                  <span>عجلة الحظ لزبائن الصيانة</span>
                  <span className="text-amber-400">🎡</span>
                </span>
                <span className="px-2 py-0.5 text-[9px] sm:text-[10px] bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black rounded-full animate-pulse">
                  هدايا فورية 🎁
                </span>
              </div>
              <p className="text-xs text-rose-200/90 leading-relaxed font-medium max-w-xl">
                صلح جهازك بمركز نيو فون واستلم كود سحب خاص لتدوير العجلة وربح هدايا وجوائز الصيانة الفورية! 🎁
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigateTo('lucky-wheel');
              }}
              className="w-full md:w-auto px-5 py-3 rounded-xl bg-gradient-to-l from-amber-400 via-yellow-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 group-hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>جرّب تدوير العجلة الآن 🎯</span>
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCT ADVERTISEMENT BANNER ("الكادر الإعلاني لمنتج منفرد") */}
      {featuredProduct && (
        <section 
          id="featured-product-ad-banner" 
          className="relative overflow-hidden cursor-default rounded-3xl border border-rose-500/30 bg-gradient-to-l from-[#380616]/90 via-[#23040e]/95 to-[#120207]/90 p-5 sm:p-7 shadow-[0_0_30px_rgba(225,29,72,0.15)] transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          {/* Glowing particle decorations */}
          <div className="absolute -top-16 -left-16 w-36 h-36 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 opacity-25 blur-3xl group-hover:opacity-40 transition-opacity duration-300 pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          {/* Right side: Image + Details */}
          <div className="flex flex-col sm:flex-row items-center gap-5 relative z-10 w-full text-center sm:text-right">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-rose-400/40 shrink-0 relative shadow-xl bg-[#20030c]/90">
              <LazyImage
                src={featuredProduct.image}
                alt={featuredProduct.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[8px] font-black p-1 rounded-full shadow-md">
                ⭐
              </div>
            </div>

            <div className="flex flex-col justify-center space-y-1.5 w-full">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[10px] sm:text-xs font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5 animate-pulse">
                  <span>خدمة مميزة نيو فون 📱</span>
                </span>
                {featuredProduct.subcategory && (
                  <span className="text-[10px] sm:text-xs bg-rose-950/60 text-rose-300 font-extrabold px-2.5 py-1 rounded-full border border-rose-500/20">
                    قسم {featuredProduct.subcategory.toUpperCase().replace('_', ' ')}
                  </span>
                )}
              </div>
              <h3 className="font-sans font-black text-white text-base sm:text-xl line-clamp-2 tracking-tight">
                {featuredProduct.name}
              </h3>
              <p className="text-xs sm:text-sm text-rose-200/80 font-medium line-clamp-2 max-w-xl">
                {featuredProduct.description || "خدمة صيانة وبرمجة أو شحن معتمدة من نيو فون."}
              </p>
            </div>
          </div>

          {/* Left side: Price & Call to Action */}
          <div className="flex flex-col items-center sm:items-end justify-center shrink-0 border-t md:border-t-0 md:border-r border-rose-900/30 pt-4 md:pt-0 md:pr-6 min-w-[160px] relative z-10 text-center sm:text-right w-full md:w-auto">
            <span className="text-xs text-rose-300/80 font-black mb-1 block">السعر المعتمد</span>
            <span className="text-xl sm:text-2xl font-black text-amber-400 font-sans block tracking-wider leading-none">
              {featuredProduct.price.toLocaleString()} {featuredProduct.currency}
            </span>
            <div 
              onClick={() => setActiveProductDetail(featuredProduct)}
              className="mt-3.5 text-xs font-black text-white bg-gradient-to-r from-rose-600 via-rose-700 to-amber-600 hover:from-rose-500 hover:to-amber-500 py-2.5 px-6 rounded-xl shadow-lg group-hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-1.5 w-full sm:w-auto cursor-pointer"
            >
              <span>عرض تفاصيل الخدمة</span>
              <ArrowLeft size={14} />
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: THREE MINI ADVERTISING SCREENS (EDITABLE) GRID */}
      {miniCardBanners.length > 0 && (
        <section id="mini-ads-grids" className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          {miniCardBanners.map((ad, index) => (
            <div 
              key={ad.id}
              className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-rose-900/30 bg-gradient-to-br from-[#2e0612]/90 via-[#1c030b]/95 to-[#140107]/90 p-4 sm:p-6 md:p-8 shadow-xl flex flex-col justify-between min-h-[170px] sm:min-h-[220px] md:min-h-[260px] group hover:border-rose-400/40 transition-all duration-300"
            >
              {/* Background decorative image with low opacity */}
              <div className="absolute inset-0 z-0 opacity-20 filter brightness-75 contrast-125 transition-transform duration-500 group-hover:scale-105">
                <LazyImage 
                  src={ad.image} 
                  alt={ad.title} 
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Subtle colored glow */}
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-rose-500/10 blur-3xl opacity-60" />
              
              <div className="relative z-10 space-y-1.5 md:space-y-2 text-right">
                <span className="inline-flex px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25 text-[8px] sm:text-[10px] font-black tracking-wider leading-none">
                  {[
                    'خصم فوري 25% 🏷️',
                    'عروض حصرية 📱',
                    'تسليم فوري ومباشر ⚡',
                    'باقات ممتازة ✨',
                    'ضمان حقيقي 🛡️',
                    'أسعار مخفضة 🪙',
                    'صيانة معتمدة 🛠️',
                    'خدمة VIP ⭐'
                  ][index % 8]}
                </span>
                <h3 className="text-xs sm:text-base md:text-lg lg:text-xl font-black text-white leading-snug">
                  {ad.title}
                </h3>
                <p className="text-[10px] sm:text-xs text-rose-200/80 leading-normal sm:leading-relaxed font-semibold max-w-sm line-clamp-2 sm:line-clamp-none">
                  {ad.description}
                </p>
              </div>

              <div className="relative z-10 pt-2 sm:pt-4 flex justify-start">
                <button
                  onClick={() => navigateTo('category', ad.categoryLink)}
                  className="px-3 py-1.5 sm:px-5 sm:py-2.5 bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 active:scale-95 text-white text-[10px] sm:text-xs font-black rounded-lg sm:rounded-xl cursor-pointer hover:shadow-lg hover:shadow-rose-600/25 transition-all flex items-center gap-1 sm:gap-1.5"
                >
                  <span>{ad.buttonText || 'اشحن الآن'}</span>
                  <ArrowLeft size={12} className="sm:w-3.5 sm:h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* GORGEOUS STEP-BY-STEP NOTIFICATION DIRECTION/SETTINGS MODAL */}
      {showNotifGuidanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in text-right" dir="rtl">
          <div className="bg-[#1c0309] border border-rose-900/40 rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl relative space-y-5 overflow-hidden">
            {/* Ambient decorative blobs */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-rose-900/30 pb-4 relative z-10 w-full">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-rose-500/15 text-rose-300 rounded-2xl shrink-0 border border-rose-500/20">
                  <Settings size={22} className="animate-spin-slow text-rose-400" />
                </div>
                <div>
                  <h3 className="text-white text-xs sm:text-sm font-black">إعدادات تفعيل الإشعارات والتنبيهات ⚙️🔔</h3>
                  <p className="text-[10px] text-rose-300/80 font-bold">نيو فون - دليل تفعيل الأذونات السريعة</p>
                </div>
              </div>
              <button 
                onClick={() => setShowNotifGuidanceModal(false)}
                className="p-1.5 hover:bg-white/5 text-rose-300 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Instruction Steps List */}
            <div className="space-y-4 relative z-10 py-1">
              
              {/* Step 1 */}
              <div className="flex gap-3 text-right items-start">
                <span className="w-6 h-6 rounded-lg bg-rose-500/15 text-rose-300 text-xs font-black flex items-center justify-center border border-rose-500/25 shrink-0">١</span>
                <div className="space-y-1">
                  <h4 className="text-white text-xs sm:text-sm font-bold flex items-center gap-1.5">
                    <Lock size={13} className="text-rose-400" />
                    <span>انقر على أيقونة القفل أو الخيارات في الأعلى 🔒</span>
                  </h4>
                  <p className="text-rose-100/80 text-xs leading-relaxed font-semibold">
                    في شريط عنوان متصفحك بالأعلى (بجانب موقع <span className="font-mono text-amber-400">newphone.store</span>)، ستجد أيقونة قفل الأمان أو إعدادات الصفحة. قم بالنقر عليها لعرض لوحة التحكم للأذونات.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-3 text-right items-start">
                <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-black flex items-center justify-center border border-amber-500/20 shrink-0">٢</span>
                <div className="space-y-1">
                  <h4 className="text-white text-xs sm:text-sm font-bold flex items-center gap-1.5">
                    <BellRing size={13} className="text-emerald-400" />
                    <span>فعّل خيار الإشعارات (Notifications) 🟢</span>
                  </h4>
                  <p className="text-slate-300 text-xs leading-relaxed font-semibold">
                    ابحث عن خيار <strong className="text-white font-extrabold">الإشعارات (Notifications)</strong> أو <strong className="text-white font-extrabold">أذونات الموقع (Permissions)</strong>، وقم بتحويل الإذن من حظر (Block) إلى <strong className="text-emerald-400 font-extrabold">سماح (Allow)</strong> لتلقي تحديثات الشحن الفورية.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-3 text-right items-start">
                <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-black flex items-center justify-center border border-amber-500/20 shrink-0">٣</span>
                <div className="space-y-1">
                  <h4 className="text-white text-xs sm:text-sm font-bold flex items-center gap-1.5">
                    <Smartphone size={13} className="text-indigo-400 animate-pulse" />
                    <span>لمستخدمي هواتف آيفون (Safari Mobile) 📱</span>
                  </h4>
                  <p className="text-slate-300 text-xs leading-relaxed font-semibold">
                    إذا شحنت من هاتف آيفون، يرجى النقر على زر <strong className="text-white">مشاركة (Share 📤)</strong> ثم اختر <strong className="text-white">إضافة للشاشة الرئيسية (Add to Home)</strong>. قم بتشغيل التطبيق من شاشتك لتفعيل الإشعارات وتلقي الشحنات فورياً.
                  </p>
                </div>
              </div>

              {isNativePlatform() ? (
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-right space-y-1.5">
                  <h5 className="text-amber-400 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 animate-pulse">
                    <Smartphone size={14} />
                    <span>تطبيق نيو فون APK 📱</span>
                  </h5>
                  <p className="text-slate-300 text-xs leading-relaxed font-bold">
                    لتلقي إشعارات الشحن الفورية وحالات طلباتك مباشرة على جوالك، يرجى النقر على الزر بالأسفل لفتح إعدادات النظام وتفعيل الإذن بضغطة واحدة!
                  </p>
                </div>
              ) : isInIframe ? (
                <div className="p-3.5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-right">
                  <h5 className="text-yellow-400 text-xs font-extrabold flex items-center gap-1.5 mb-1">
                    <Info size={14} />
                    <span>ملاحظة المستعرض السريع:</span>
                  </h5>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-bold">
                    أنت حالياً تتصفح المتجر من داخل نافذة تجريبية ومثبتة. يرجى النقر على زر المعاينة المستقلة في الأعلى لتستطيع السماح وتفعيل إشعار نيو فون بنجاح.
                  </p>
                </div>
              ) : null}

            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-2 relative z-10 pt-4 border-t border-white/5 w-full">
              {isNativePlatform() ? (
                <button
                  onClick={() => {
                    openNativeAppSettings();
                    setShowNotifGuidanceModal(false);
                  }}
                  className="w-full text-center px-5 py-3 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 text-xs sm:text-sm font-black rounded-xl cursor-pointer shadow-lg hover:shadow-amber-500/25 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Settings size={15} className="animate-spin-slow text-slate-950" />
                  <span>الذهاب إلى إعدادات النظام للتفعيل 🔓📲</span>
                </button>
              ) : isInIframe ? (
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center px-5 py-2.5 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 text-xs font-black rounded-xl cursor-pointer shadow-lg active:scale-95 transition-all"
                >
                  الذهاب لتبويب مستقل للتفعيل اﻵن 🚀
                </a>
              ) : (
                <button
                  onClick={async () => {
                    setShowNotifGuidanceModal(false);
                    try {
                      const res = await nativeRequestNotif();
                      setNotifPermission(res);
                      if (res === 'granted') {
                        setShowNotifBanner(false);
                      }
                    } catch (_) {}
                  }}
                  className="w-full px-5 py-2.5 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 text-xs font-black rounded-xl cursor-pointer shadow-lg active:scale-95 transition-all text-center"
                >
                  فهمت الخطوات، سأطلب الأذونات الآن! 👍
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
