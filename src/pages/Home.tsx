/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  openNativeAppSettings,
  subscribeOneSignalPermissionChange,
  ONESIGNAL_PERMISSION_GRANTED_EVENT
} from '../utils/notificationsHelper';

// Icon resolver helper for customizable quick navigation tabs (14px-16px proportional sizing)
const resolveTabIcon = (iconName?: string) => {
  switch (iconName) {
    case 'Wrench': return <Wrench className="w-[15px] h-[15px] text-rose-400" />;
    case 'Cpu': return <Cpu className="w-[15px] h-[15px] text-amber-400" />;
    case 'Gamepad': return <Gamepad className="w-[15px] h-[15px] text-amber-500" />;
    case 'Gamepad2': return <Gamepad2 className="w-[15px] h-[15px] text-amber-500" />;
    case 'Coins': return <Coins className="w-[15px] h-[15px] text-amber-500" />;
    case 'Smartphone': return <Smartphone className="w-[15px] h-[15px] text-amber-500" />;
    case 'Share2': return <Share2 className="w-[15px] h-[15px] text-amber-500" />;
    case 'Tv': return <Tv className="w-[15px] h-[15px] text-amber-500" />;
    case 'Sparkles': return <Sparkles className="w-[15px] h-[15px] text-amber-500" />;
    case 'Star': return <Star className="w-[15px] h-[15px] text-amber-500" />;
    case 'Layers': return <Layers className="w-[15px] h-[15px] text-amber-500" />;
    case 'Trophy': return <Trophy className="w-[15px] h-[15px] text-amber-500" />;
    case 'Gift': return <Gift className="w-[15px] h-[15px] text-amber-500" />;
    case 'Heart': return <Heart className="w-[15px] h-[15px] text-amber-500" />;
    case 'ShoppingBag': return <ShoppingBag className="w-[15px] h-[15px] text-amber-500" />;
    case 'Cloud': return <Cloud className="w-[15px] h-[15px] text-sky-400" />;
    default: return <Wrench className="w-[15px] h-[15px] text-rose-400" />;
  }
};

export const Home: React.FC = React.memo(() => {
  const { navigateTo, adBanners, products, featuredAdProductId, setActiveProductDetail, footerConfig } = useStore();
  
  const featuredProduct = useMemo(
    () => products.find(p => p.id === featuredAdProductId && !p.storeId),
    [products, featuredAdProductId]
  );

  const conciseBannerDefaults: Record<string, { title: string; description: string; legacyTitles: string[]; legacyDescriptions: string[] }> = {
    ad_repair: {
      title: 'صيانة وبرمجة الهواتف',
      description: 'شاشات وبطاريات أصلية بضمان فوري.',
      legacyTitles: ['مركز نيو فون لصيانة وتبديل شاشات الهواتف'],
      legacyDescriptions: ['أقوى مركز صيانة متخصص في العراق لتبديل الشاشات الأصلية والبطاريات وصيانة المذربورد بضمان حقيقي.']
    },
    ad_software: {
      title: 'برمجة وفك الشفرات',
      description: 'تفليش رسمي وتخطي الحماية بأسرع وقت.',
      legacyTitles: ['برمجة الهواتف وفك الشفرات وتخطي الحسابات'],
      legacyDescriptions: ['حلول برمجية احترافية لتفليش أحدث الرومات الرسمية، فك قيود الشبكة، تخطي FRP، وإصلاح مشاكل البوت.']
    },
    ad_crypto_usdt: {
      title: 'شحن العملات الرقمية USDT',
      description: 'تحويل وشحن فوري بأفضل سعر صرف.',
      legacyTitles: ['شحن العملات الرقمية والمحافظ USDT بأمان'],
      legacyDescriptions: ['تحويل وشحن USDT تيثر (TRC20 / BEP20) وبطاقات بايننس Binance بأسرع وقت وأفضل أسعار صرف في العراق.']
    },
    ad1: {
      title: 'شحن شدات وجواهر الألعاب',
      description: 'شحن فوري بالآيدي بأفضل الأسعار.',
      legacyTitles: ['مهرجان شحن ببجي وجواهر الألعاب'],
      legacyDescriptions: ['أقوى خصم في العراق لشحن شدات UC والآيدي فوري وتلقائي دون انتظار وبكل فئات الشحن.']
    },
    ad2: {
      title: 'اشتراكات وتطبيقات بريميوم',
      description: 'حسابات مضمونة 100% وتسليم فوري.',
      legacyTitles: ['اشتراكات نتفلكس وتطبيقات سريعة'],
      legacyDescriptions: ['شاشات نتفلكس Ultra HD وحسابات بريميوم يوتيوب وتلغرام مع ضمان فعال 100% طوال فترة الاشتراك.']
    },
    ad4: {
      title: 'ترويج سوشيال ميديا',
      description: 'متابعين وتفاعل حقيقي',
      legacyTitles: ['ترويج وتكبير حسابات السوشيال ميديا'],
      legacyDescriptions: ['ارفع مبيعاتك وحضورك الرقمي بالترويج الممول وإرسال متابعين ومعجبين حقيقيين.']
    },
    ad5: {
      title: 'بطاقات واشتراكات',
      description: 'بطاقات رقمية فورية',
      legacyTitles: ['اشتراكات هدايا وبطاقات رقمية مميزة'],
      legacyDescriptions: ['بطاقات آيتونز، جوجل بلاي، وبلايستيشن بأرخص وأفضل الأسعار مع تسليم فوري وتلقائي.']
    },
    ad6: {
      title: 'شحن الألعاب',
      description: 'شدات وجواهر فورية',
      legacyTitles: ['تصفح أحدث بطاقات شحن الألعاب الكبرى'],
      legacyDescriptions: ['شحن حسابات كول اوف ديوتي، فيفا اف سي، روبلوكس، والمزيد بأرخص الأسعار في العراق.']
    },
    ad8: {
      title: 'إكسسوارات وسماعات',
      description: 'سماعات وأجهزة قيمنق',
      legacyTitles: ['سماعات احترافية وأجهزة تحكم ملموسة'],
      legacyDescriptions: ['احصل على ملحقات قيمنق حصرية وسماعات قوية تصلك لباب بيتك بضمان حقيقي وفوري.']
    }
  };

  // Categorize banners based on isMiniCard property and apply concise defaults over legacy long cached text
  const { sliderBanners, miniCardBanners } = useMemo(() => {
    const normalized = adBanners.map((ad) => {
      const rule = conciseBannerDefaults[ad.id];
      if (!rule) return ad;
      return {
        ...ad,
        title: rule.legacyTitles.includes(ad.title?.trim()) ? rule.title : ad.title,
        description: rule.legacyDescriptions.includes(ad.description?.trim()) ? rule.description : ad.description
      };
    });
    const slider = normalized.filter(ad => ad.isMiniCard !== true);
    const mini = normalized.filter(ad => ad.isMiniCard === true);
    return { sliderBanners: slider, miniCardBanners: mini };
  }, [adBanners]);

  const activeSliderBanners = sliderBanners.length > 0 ? sliderBanners : adBanners;

  // Carousel State for Ads ("شاشه تظهر في الاعلانات")
  const [currentAdIdx, setCurrentAdIdx] = useState<number>(0);

  // Notification states
  const [notifPermission, setNotifPermission] = useState<string>('default');
  const [showNotifBanner, setShowNotifBanner] = useState<boolean>(false);
  const [notifSuccessMsg, setNotifSuccessMsg] = useState<string | null>(null);
  const [isInIframe, setIsInIframe] = useState<boolean>(false);
  const [showNotifGuidanceModal, setShowNotifGuidanceModal] = useState<boolean>(false);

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

  // Check OneSignal / native notification permission status and listen for changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFrame = window.self !== window.top && !isNativePlatform();
    setIsInIframe(isFrame);

    let active = true;

    const initPermissions = async () => {
      const oneSignalGranted = Boolean(window.__oneSignalReady && window.OneSignal?.Notifications?.permission);
      if (oneSignalGranted) {
        if (!active) return;
        setNotifPermission('granted');
        setShowNotifBanner(false);
        return;
      }

      const perm = await getNotificationPermission();
      if (!active) return;
      setNotifPermission(perm);
      setShowNotifBanner(perm !== 'granted');
    };

    initPermissions();

    const unsubscribe = subscribeOneSignalPermissionChange((granted) => {
      if (!active) return;
      if (granted) {
        setNotifPermission('granted');
        setShowNotifBanner(false);
        setShowNotifGuidanceModal(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const showActivationSuccess = useCallback(() => {
    setShowNotifBanner(false);
    setNotifPermission('granted');
    setNotifSuccessMsg('تم تفعيل الإشعارات بنجاح! ستصلك التنبيهات والعروض الحصرية أولاً بأول 🎉');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(ONESIGNAL_PERMISSION_GRANTED_EVENT));
    }
    setTimeout(() => {
      setNotifSuccessMsg(null);
    }, 5500);
  }, []);

  const handleRequestNotifPermission = async () => {
    if (typeof window === 'undefined') return;

    // Direct redirection logic if on APK platform
    if (isNativePlatform()) {
      const currentPerm = await getNotificationPermission();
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
          showActivationSuccess();
          showLocalNotification("📱 نيو فون - تم التفعيل!", "تهانينا! الإشعارات نشطة الآن لاستقبال العروض والشحنات في ثوانٍ معدودة. 🎉");
        } else {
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

    // Standard browsers: trigger OneSignal v16 Web Push permission prompt (with preview fallback)
    try {
      let isGranted = false;
      if (window.__oneSignalReady && window.OneSignal?.Notifications) {
        await window.OneSignal.Notifications.requestPermission();
        isGranted =
          Boolean(window.OneSignal.Notifications.permission) ||
          ('Notification' in window && window.Notification.permission === 'granted');
      } else {
        const res = await nativeRequestNotif();
        isGranted = Boolean(window.__oneSignalReady && window.OneSignal?.Notifications?.permission) || res === 'granted';
      }

      if (isGranted) {
        showActivationSuccess();
        showLocalNotification("📱 نيو فون - تم التفعيل!", "تهانينا! الإشعارات نشطة الآن لاستقبال العروض والشحنات في ثوانٍ معدودة. 🎉");
      } else {
        setNotifPermission('Notification' in window ? window.Notification.permission : 'default');
        setShowNotifGuidanceModal(true);
      }
    } catch (err) {
      console.error('OneSignal permission request failed:', err);
      setShowNotifGuidanceModal(true);
    }
  };

  const handlePrevAd = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (activeSliderBanners.length === 0) return;
    setCurrentAdIdx((prev) => (prev - 1 + activeSliderBanners.length) % activeSliderBanners.length);
  }, [activeSliderBanners.length]);

  const handleNextAd = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (activeSliderBanners.length === 0) return;
    setCurrentAdIdx((prev) => (prev + 1) % activeSliderBanners.length);
  }, [activeSliderBanners.length]);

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
    <div id="newphone-home-view" className="pb-6 sm:pb-10 text-right text-slate-100">

      {/* SECTION 1: ADS CAROUSEL ("شاشه تظهر في الاعلانات") */}
      <section id="ads-carousel-section" className="relative w-full mb-3 sm:mb-4 rounded-xl sm:rounded-2xl overflow-hidden border border-rose-900/35 shadow-[0_8px_24px_rgba(74,9,23,0.4)]">
        <div 
          className="relative min-h-[144px] sm:min-h-[195px] md:min-h-[240px] bg-[#180208] overflow-hidden select-none cursor-pointer"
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
              className={`absolute inset-0 w-full h-full transition-[transform,opacity] duration-500 ease-out will-change-transform ${
                idx === currentAdIdx 
                  ? 'opacity-100 translate-x-0 scale-100' 
                  : 'opacity-0 translate-x-full scale-95 pointer-events-none'
              }`}
            >
              <LazyImage
                src={ad.image}
                alt={ad.title}
                priority={idx === 0}
                className="w-full h-full object-cover opacity-55 object-center filter brightness-[0.82] contrast-[1.05]"
              />
              
              {/* Overlay content positioned RTL with high-contrast scrim */}
              <div className="absolute inset-0 bg-gradient-to-l from-[#140106]/95 via-[#24040e]/85 to-[#140106]/40 flex flex-col justify-center px-3.5 pt-3 pb-7 sm:px-8 sm:py-6 md:px-12 text-white space-y-1 sm:space-y-1.5">
                <h2 className="text-[17px] sm:text-[21px] md:text-[24px] font-bold leading-snug max-w-xl font-sans text-rose-50 text-balance break-words">
                  {ad.title}
                </h2>
                <p className="text-[12px] sm:text-[13px] md:text-[14px] text-rose-100/85 max-w-lg leading-relaxed font-normal text-pretty break-words">
                  {ad.description}
                </p>
                <div className="text-[11px] sm:text-[12px] text-amber-400 font-bold flex items-center gap-1 pt-0.5">
                  <span>اطلب الخدمة الآن ⚡</span>
                </div>
              </div>
            </div>
          ))}

          {/* Indicator Dot indicators */}
          <div className="absolute bottom-2 sm:bottom-3 left-1/2 flex items-center gap-1.5 transform -translate-x-1/2 bg-black/65 px-2.5 py-1 rounded-full border border-rose-500/20 z-20">
            {activeSliderBanners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`شريحة ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentAdIdx(idx);
                }}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer ${
                  idx === currentAdIdx ? 'w-4 bg-rose-500' : 'w-1.5 bg-white/35'
                }`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* QUICK CATEGORY BAR (12px font, 14px-16px icons) */}
      <div 
        id="quick-custom-tabs-container" 
        className="w-full select-none text-right mb-3 sm:mb-4"
        dir="rtl"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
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
              icon: <Sparkles className="w-[15px] h-[15px] text-amber-400" />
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
                className="h-[34px] sm:h-[36px] px-2.5 sm:px-3.5 rounded-xl text-[12px] font-bold whitespace-nowrap transition-colors border shrink-0 cursor-pointer bg-[#24040e]/70 text-rose-100/90 border-rose-900/35 hover:bg-rose-900/45 hover:border-rose-400/40 hover:text-white flex items-center gap-1.5 active:scale-95"
              >
                <span className="shrink-0 flex items-center justify-center">
                  {tab.icon}
                </span>
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* NOTIFICATION ACTIVATION SUCCESS MESSAGE */}
      {notifSuccessMsg && (
        <div
          id="newphone-notification-success"
          className="rounded-xl sm:rounded-2xl p-2.5 sm:p-3 mb-3 sm:mb-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 shadow-md flex items-center justify-between gap-2.5 animate-fade-in"
          dir="rtl"
        >
          <div className="flex items-center gap-2 text-right min-w-0 flex-1">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <p className="text-[12px] font-bold leading-snug text-emerald-100">
              {notifSuccessMsg}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNotifSuccessMsg(null)}
            className="p-1 text-emerald-300/80 hover:text-white rounded-lg cursor-pointer shrink-0"
            aria-label="إغلاق"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* NOTIFICATION PERMISSION BANNER (Single concise line + button) */}
      {showNotifBanner && !notifSuccessMsg && (
        <div 
          id="newphone-notification-banner" 
          className="relative overflow-hidden rounded-xl sm:rounded-2xl p-2.5 sm:p-3 mb-3 sm:mb-4 bg-gradient-to-l from-[#3b0615] via-[#24040e] to-[#140207] border border-rose-500/30 shadow-md flex items-center justify-between gap-2.5 animate-fade-in"
          dir="rtl"
        >
          <div className="flex items-center gap-2 text-right relative z-10 min-w-0 flex-1">
            <div className="p-1.5 sm:p-2 bg-rose-500/20 text-rose-300 rounded-lg shrink-0 border border-rose-500/30 flex items-center justify-center">
              <Megaphone size={15} className="text-rose-400" />
            </div>
            <p className="text-white text-[12px] font-bold leading-snug text-pretty">
              فعّل الإشعارات لمتابعة طلباتك والعروض الحصرية
            </p>
          </div>

          <button
            onClick={handleRequestNotifPermission}
            className="h-8 px-2.5 sm:px-3.5 bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-[12px] font-bold rounded-lg cursor-pointer shadow-sm active:scale-95 transition-transform flex items-center justify-center gap-1 shrink-0 whitespace-nowrap relative z-10"
          >
            <BellRing size={14} />
            <span>تفعيل الإشعارات</span>
          </button>
        </div>
      )}

      {/* 2-COLUMN PROMO GRID: LUCKY WHEEL + FEATURED PRODUCT */}
      <div className={`grid gap-2.5 sm:gap-4 mb-3 sm:mb-4 ${featuredProduct ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {/* SECTION: LUCKY WHEEL PROMOTION BANNER */}
        <section 
          id="lucky-wheel-home-banner" 
          onClick={() => navigateTo('lucky-wheel')}
          className="relative overflow-hidden rounded-xl sm:rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#2c0515]/95 via-[#38081a]/95 to-[#1c030c]/95 p-2.5 sm:p-4 shadow-md cursor-pointer group hover:border-amber-400/70 transition-colors flex flex-col justify-between gap-2"
          dir="rtl"
        >
          <div className="relative z-10 flex items-center gap-2 text-right">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-amber-400 via-rose-600 to-amber-500 p-0.5 shrink-0">
              <div className="w-full h-full rounded-[6px] bg-[#1b030a] flex items-center justify-center text-sm sm:text-base">
                🎡
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[13px] sm:text-[14px] font-bold text-white leading-snug text-balance">
                عجلة الحظ
              </h3>
              <p className="text-[11px] sm:text-[12px] text-rose-100/80 leading-snug font-normal mt-0.5">
                جرّب حظك واربح جوائز فورية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigateTo('lucky-wheel');
            }}
            className="relative z-10 w-full h-8 px-2.5 rounded-lg bg-gradient-to-l from-amber-400 via-yellow-400 to-amber-500 text-slate-950 font-bold text-[12px] shadow-sm active:scale-95 transition-transform flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span className="truncate">جرّب العجلة</span>
            <ArrowLeft size={13} className="shrink-0" />
          </button>
        </section>

        {/* FEATURED PRODUCT ADVERTISEMENT BANNER */}
        {featuredProduct && (
          <section 
            id="featured-product-ad-banner" 
            onClick={() => setActiveProductDetail(featuredProduct)}
            className="relative overflow-hidden cursor-pointer rounded-xl sm:rounded-2xl border border-rose-500/30 bg-gradient-to-br from-[#380616]/90 via-[#23040e]/95 to-[#120207]/90 p-2.5 sm:p-4 shadow-md transition-colors hover:border-rose-400/60 flex flex-col justify-between gap-2"
          >
            <div className="flex items-center gap-2 relative z-10">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg overflow-hidden border border-rose-400/35 shrink-0 relative bg-[#20030c]/90">
                <LazyImage
                  src={featuredProduct.image}
                  alt={featuredProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 text-right">
                <h3 className="font-sans font-bold text-white text-[13px] sm:text-[14px] leading-snug line-clamp-1">
                  {featuredProduct.name}
                </h3>
                <div className="text-[11px] sm:text-[12px] font-bold text-amber-400 font-sans tabular-nums mt-0.5">
                  {featuredProduct.price.toLocaleString()} {featuredProduct.currency}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveProductDetail(featuredProduct);
              }}
              className="relative z-10 w-full h-8 px-2.5 text-[12px] font-bold text-white bg-gradient-to-r from-rose-600 via-rose-700 to-amber-600 hover:from-rose-500 hover:to-amber-500 rounded-lg shadow-sm active:scale-95 transition-transform flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span className="truncate">تفاصيل الخدمة</span>
              <ArrowLeft size={13} className="shrink-0" />
            </button>
          </section>
        )}
      </div>

      {/* SECTION 2: THE 4 CENTER FEATURE CARDS (2x2 MOBILE/TABLET, 4-COL DESKTOP) */}
      {miniCardBanners.length > 0 && (
        <section id="mini-ads-grids" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 cv-auto">
          {miniCardBanners.map((ad) => (
            <div 
              key={ad.id}
              className="relative overflow-hidden rounded-xl sm:rounded-2xl border border-rose-900/35 bg-gradient-to-br from-[#2e0612]/90 via-[#1c030b]/95 to-[#140107]/95 p-2.5 sm:p-4 shadow-md flex flex-col justify-between min-h-[112px] sm:min-h-[132px] group hover:border-rose-400/45 transition-colors duration-200 gap-2.5"
            >
              {/* Background decorative image with soft scrim */}
              <div className="absolute inset-0 z-0 opacity-20 filter brightness-75 contrast-115 transition-transform duration-300 group-hover:scale-105">
                <LazyImage 
                  src={ad.image} 
                  alt={ad.title} 
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="relative z-10 space-y-1 text-right">
                <h3 className="text-[13px] sm:text-[14px] font-bold text-white leading-snug text-balance">
                  {ad.title}
                </h3>
                {ad.description && (
                  <p className="text-[11px] sm:text-[12px] text-rose-100/80 leading-snug font-normal line-clamp-1">
                    {ad.description}
                  </p>
                )}
              </div>

              <div className="relative z-10 flex justify-start">
                <button
                  onClick={() => navigateTo('category', ad.categoryLink)}
                  className="w-full h-8 px-2.5 bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 active:scale-95 text-white text-[12px] font-bold rounded-lg cursor-pointer transition-transform flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <span className="truncate">{ad.buttonText || 'اشحن الآن'}</span>
                  <ArrowLeft size={13} className="shrink-0" />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* GORGEOUS STEP-BY-STEP NOTIFICATION DIRECTION/SETTINGS MODAL */}
      {showNotifGuidanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in text-right" dir="rtl">
          <div className="bg-[#1c0309] border border-rose-900/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 max-w-md w-full shadow-2xl relative space-y-3.5 overflow-hidden">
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
                    await handleRequestNotifPermission();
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
});
