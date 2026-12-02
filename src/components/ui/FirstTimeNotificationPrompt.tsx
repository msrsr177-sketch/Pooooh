/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BellRing, 
  Sparkles, 
  CheckCircle2, 
  X, 
  ShieldCheck, 
  Zap, 
  Smartphone, 
  Wrench, 
  AlertCircle,
  Settings,
  RefreshCw
} from 'lucide-react';
import { 
  getNotificationPermission, 
  requestNotificationPermission, 
  showLocalNotification,
  openNativeAppSettings,
  isNativePlatform,
  subscribeOneSignalPermissionChange,
  ONESIGNAL_PERMISSION_GRANTED_EVENT
} from '../../utils/notificationsHelper';
import { useAuth } from '../../context/AuthContext';

const NOTIF_STORAGE_KEY = 'newphone_notif_first_visit_prompt_v2';

export const FirstTimeNotificationPrompt: React.FC = () => {
  const { currentUser, requestNotificationPermission: authReqPermission } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'blocked'>('idle');
  const [permissionState, setPermissionState] = useState<string>('default');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let active = true;

    const checkAndPrompt = async () => {
      try {
        if (window.__oneSignalReady && window.OneSignal?.Notifications?.permission) {
          if (active) setPermissionState('granted');
          return;
        }

        const currentPerm = await getNotificationPermission();
        if (!active) return;
        setPermissionState(currentPerm);

        // If already granted, no need to prompt
        if (currentPerm === 'granted') {
          return;
        }

        // Check if user has already permanently dismissed or acted on this prompt
        const dismissed = localStorage.getItem(NOTIF_STORAGE_KEY);
        if (dismissed === 'granted' || dismissed === 'dismissed_permanently') {
          return;
        }

        // Slight delay (750ms) to ensure smooth initial page rendering before popping up
        timer = setTimeout(() => {
          if (active && !(window.__oneSignalReady && window.OneSignal?.Notifications?.permission)) {
            setIsOpen(true);
          }
        }, 750);
      } catch (err) {
        console.warn('Notification permission check warning:', err);
      }
    };

    checkAndPrompt();

    const unsubscribe = subscribeOneSignalPermissionChange((granted) => {
      if (!active) return;
      if (granted) {
        setPermissionState('granted');
        setStatus('success');
        localStorage.setItem(NOTIF_STORAGE_KEY, 'granted');
        setTimeout(() => {
          if (active) setIsOpen(false);
        }, 1800);
      }
    });

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const handleActivateNotifications = async () => {
    setLoading(true);
    try {
      let granted = false;

      if (!isNativePlatform() && typeof window !== 'undefined' && window.__oneSignalReady && window.OneSignal?.Notifications) {
        await window.OneSignal.Notifications.requestPermission();
        granted =
          Boolean(window.OneSignal.Notifications.permission) ||
          ('Notification' in window && window.Notification.permission === 'granted');
        setPermissionState(granted ? 'granted' : ('Notification' in window ? window.Notification.permission : 'default'));
      } else {
        const result = await requestNotificationPermission();
        setPermissionState(result);
        granted = Boolean(typeof window !== 'undefined' && window.__oneSignalReady && window.OneSignal?.Notifications?.permission) || result === 'granted';
      }

      if (granted) {
        setStatus('success');
        localStorage.setItem(NOTIF_STORAGE_KEY, 'granted');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(ONESIGNAL_PERMISSION_GRANTED_EVENT));
        }

        // Haptic feedback if supported on mobile
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate([100, 50, 100]);
          } catch (_) {}
        }

        // Also update AuthContext profile if logged in
        if (currentUser && authReqPermission) {
          try {
            await authReqPermission();
          } catch (_) {}
        }

        // Trigger welcome notification
        try {
          await showLocalNotification(
            "📱 متجر نيو فون - تم التفعيل بنجاح!",
            "تهانينا! الإشعارات نشطة الآن لاستقبال العروض والشحنات وحالات الصيانة أولاً بأول. 🎉"
          );
        } catch (_) {}

        // Auto close dialog after showing success feedback
        setTimeout(() => {
          setIsOpen(false);
        }, 1800);
      } else {
        setStatus('blocked');
        localStorage.setItem(NOTIF_STORAGE_KEY, 'blocked');
      }
    } catch (err) {
      console.error('Error activating notifications:', err);
      setStatus('blocked');
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem(NOTIF_STORAGE_KEY, 'dismissed_temporarily');
    setIsOpen(false);
  };

  const handleOpenSettingsOrRetry = async () => {
    if (isNativePlatform()) {
      openNativeAppSettings();
    } else {
      // Re-trigger standard request
      handleActivateNotifications();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      id="first-time-notification-prompt"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in select-none"
      dir="rtl"
    >
      <div 
        className="relative w-full max-w-sm rounded-2xl border border-rose-500/30 bg-gradient-to-b from-[#1f040d]/95 via-[#140208]/95 to-[#0b0104]/98 text-slate-100 p-4 sm:p-5 shadow-[0_10px_50px_rgba(225,29,72,0.35)] animate-zoom-in overflow-hidden"
      >
        {/* Glowing Background Glows */}
        <div className="absolute -top-14 -right-14 w-32 h-32 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-14 -left-14 w-32 h-32 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-3 left-3 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="إغلاق التنبيه"
        >
          <X size={16} />
        </button>

        {/* SUCCESS STATE */}
        {status === 'success' ? (
          <div className="text-center py-4 space-y-3 animate-fade-in">
            <div className="w-13 h-13 rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400 shadow-xl shadow-emerald-950/60 animate-bounce">
              <CheckCircle2 size={28} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-white">تم تفعيل الإشعارات بنجاح! 🎉</h3>
              <p className="text-[11px] text-emerald-300 font-bold">
                ستصلك الآن تنبيهات الشحن الفوري، حالات طلباتك، وأحدث أكواد الخصم أولاً بأول.
              </p>
            </div>
          </div>
        ) : status === 'blocked' ? (
          /* BLOCKED / GUIDANCE STATE */
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 shadow-lg">
                <AlertCircle size={20} />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">الإشعارات بحاجة لإذن من المتصفح ⚙️</h3>
                <p className="text-[11px] text-amber-300 font-bold">خطوات بسيطة لتفعيل التنبيهات يدوياً</p>
              </div>
            </div>

            <div className="bg-black/40 border border-white/10 rounded-xl p-3 space-y-2 text-[11px] text-slate-300 leading-relaxed font-semibold">
              <div className="flex items-start gap-2">
                <span className="w-4.5 h-4.5 rounded-full bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                <p>انقر على أيقونة القفل <strong className="text-white">🔒</strong> أو إعدادات الصفحة في شريط العنوان بالأعلى.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4.5 h-4.5 rounded-full bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                <p>ابحث عن <strong className="text-white">الإشعارات (Notifications)</strong> وغيّر الإذن إلى <strong className="text-emerald-400 font-extrabold">سماح (Allow) 🟢</strong>.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4.5 h-4.5 rounded-full bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                <p>أعد تحميل الصفحة لتفعيل الإشعارات واستقبال الشحنات فورياً.</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleOpenSettingsOrRetry}
                className="flex-1 py-2.5 px-3 bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-[11px] font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
              >
                <RefreshCw size={13} />
                <span>إعادة طلب الإذن الآن 🔄</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="py-2.5 px-3 bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-[11px] font-bold rounded-xl transition-all cursor-pointer"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>
        ) : (
          /* DEFAULT PROMPT STATE */
          <div className="space-y-3.5">
            {/* Header Icon & Title */}
            <div className="text-center space-y-2">
              <div className="relative inline-block">
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center text-white shadow-xl shadow-rose-950/60 mx-auto">
                  <BellRing size={26} className="animate-bounce" />
                </div>
                <div className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center animate-pulse">
                  ⚡
                </div>
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-black text-white flex items-center justify-center gap-1.5">
                  <span>تفعيل إشعارات نيو فون الفورية 🔔📱</span>
                </h3>
                <p className="text-[11px] text-rose-200/90 font-medium mt-0.5 leading-relaxed max-w-xs mx-auto">
                  احصل على تنبيهات لحظية للشحن الفوري، حالات طلبات الصيانة، وأحدث أكواد الخصومات!
                </p>
              </div>
            </div>

            {/* Feature Bullets */}
            <div className="space-y-2 bg-black/40 border border-white/8 rounded-xl p-3">
              <div className="flex items-center gap-2 text-[11px] text-slate-200 font-semibold">
                <div className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Zap size={12} />
                </div>
                <span>إشعار لحظي فور اكتمال شحن رصيدك أو حسابك ⚡</span>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-200 font-semibold">
                <div className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Wrench size={12} />
                </div>
                <span>متابعة حالة صيانة وفحص جهازك واستلام التقارير 🛠️</span>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-200 font-semibold">
                <div className="w-5 h-5 rounded-md bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <Sparkles size={12} />
                </div>
                <span>أكواد خصم مجانية وهدايا عجلة الحظ الأسبوعية 🎁</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-1.5 pt-0.5">
              <button
                type="button"
                onClick={handleActivateNotifications}
                disabled={loading}
                className="w-full py-2.5 sm:py-3 px-4 bg-gradient-to-l from-rose-600 via-rose-500 to-amber-500 hover:brightness-110 active:scale-[0.98] text-white text-xs font-black rounded-xl shadow-xl shadow-rose-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-400/30"
              >
                {loading ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>جاري تفعيل الإذن...</span>
                  </>
                ) : (
                  <>
                    <BellRing size={14} />
                    <span>تفعيل واستقبال الإشعارات الآن 🔔✨</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-1.5 text-[11px] font-bold text-slate-400 hover:text-white transition-colors cursor-pointer text-center"
              >
                تذكيري لاحقاً ⏳
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[9px] text-slate-400 text-center border-t border-white/5 pt-2.5">
              <ShieldCheck size={11} className="text-emerald-400 shrink-0" />
              <span>آمن 100% ولا نرسل إلا ما يهم طلباتك وعروض المتجر الحصرية</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
