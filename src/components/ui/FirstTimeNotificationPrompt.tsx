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
  isNativePlatform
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

    const checkAndPrompt = async () => {
      try {
        const currentPerm = await getNotificationPermission();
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
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 750);

        return () => clearTimeout(timer);
      } catch (err) {
        console.warn('Notification permission check warning:', err);
      }
    };

    checkAndPrompt();
  }, []);

  const handleActivateNotifications = async () => {
    setLoading(true);
    try {
      // 1. Trigger the native/browser permission request on this direct user click gesture
      const result = await requestNotificationPermission();
      setPermissionState(result);

      if (result === 'granted') {
        setStatus('success');
        localStorage.setItem(NOTIF_STORAGE_KEY, 'granted');

        // Haptic feedback if supported on mobile
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate([100, 50, 100]);
          } catch (_) {}
        }

        // Also update AuthContext profile if logged in
        if (authReqPermission) {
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
        // User clicked block or browser blocked the permission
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
        className="relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-gradient-to-b from-[#1f040d]/95 via-[#140208]/95 to-[#0b0104]/98 text-slate-100 p-6 sm:p-7 shadow-[0_10px_50px_rgba(225,29,72,0.35)] animate-zoom-in overflow-hidden"
      >
        {/* Glowing Background Glows */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 left-4 p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="إغلاق التنبيه"
        >
          <X size={18} />
        </button>

        {/* SUCCESS STATE */}
        {status === 'success' ? (
          <div className="text-center py-6 space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400 shadow-xl shadow-emerald-950/60 animate-bounce">
              <CheckCircle2 size={36} />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-white">تم تفعيل الإشعارات بنجاح! 🎉</h3>
              <p className="text-xs text-emerald-300 font-bold">
                ستصلك الآن تنبيهات الشحن الفوري، حالات طلباتك، وأحدث أكواد الخصم أولاً بأول.
              </p>
            </div>
          </div>
        ) : status === 'blocked' ? (
          /* BLOCKED / GUIDANCE STATE */
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 shadow-lg">
                <AlertCircle size={26} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">الإشعارات بحاجة لإذن من المتصفح ⚙️</h3>
                <p className="text-xs text-amber-300 font-bold">خطوات بسيطة لتفعيل التنبيهات يدوياً</p>
              </div>
            </div>

            <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-2.5 text-xs text-slate-300 leading-relaxed font-semibold">
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <p>انقر على أيقونة القفل <strong className="text-white">🔒</strong> أو إعدادات الصفحة في شريط العنوان بالأعلى.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <p>ابحث عن <strong className="text-white">الإشعارات (Notifications)</strong> وغيّر الإذن إلى <strong className="text-emerald-400 font-extrabold">سماح (Allow) 🟢</strong>.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
                <p>أعد تحميل الصفحة لتفعيل الإشعارات واستقبال الشحنات فورياً.</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleOpenSettingsOrRetry}
                className="flex-1 py-3 px-4 bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <RefreshCw size={14} />
                <span>إعادة طلب الإذن الآن 🔄</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="py-3 px-4 bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>
        ) : (
          /* DEFAULT PROMPT STATE */
          <div className="space-y-5">
            {/* Header Icon & Title */}
            <div className="text-center space-y-3">
              <div className="relative inline-block">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center text-white shadow-xl shadow-rose-950/60 mx-auto">
                  <BellRing size={32} className="animate-bounce" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center animate-pulse">
                  ⚡
                </div>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center justify-center gap-1.5">
                  <span>تفعيل إشعارات نيو فون الفورية 🔔📱</span>
                </h3>
                <p className="text-xs text-rose-200/90 font-medium mt-1 leading-relaxed max-w-xs mx-auto">
                  احصل على تنبيهات لحظية للشحن الفوري، حالات طلبات الصيانة، وأحدث أكواد الخصومات!
                </p>
              </div>
            </div>

            {/* Feature Bullets */}
            <div className="space-y-2.5 bg-black/40 border border-white/8 rounded-2xl p-3.5">
              <div className="flex items-center gap-2.5 text-xs text-slate-200 font-semibold">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Zap size={14} />
                </div>
                <span>إشعار لحظي فور اكتمال شحن رصيدك أو حسابك ⚡</span>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-200 font-semibold">
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Wrench size={14} />
                </div>
                <span>متابعة حالة صيانة وفحص جهازك واستلام التقارير 🛠️</span>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-200 font-semibold">
                <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <Sparkles size={14} />
                </div>
                <span>أكواد خصم مجانية وهدايا عجلة الحظ الأسبوعية 🎁</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleActivateNotifications}
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-l from-rose-600 via-rose-500 to-amber-500 hover:brightness-110 active:scale-[0.98] text-white text-xs sm:text-sm font-black rounded-2xl shadow-xl shadow-rose-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-400/30"
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>جاري تفعيل الإذن...</span>
                  </>
                ) : (
                  <>
                    <BellRing size={16} />
                    <span>تفعيل واستقبال الإشعارات الآن 🔔✨</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer text-center"
              >
                تذكيري لاحقاً ⏳
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 text-center border-t border-white/5 pt-3">
              <ShieldCheck size={12} className="text-emerald-400 shrink-0" />
              <span>آمن 100% ولا نرسل إلا ما يهم طلباتك وعروض المتجر الحصرية</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
