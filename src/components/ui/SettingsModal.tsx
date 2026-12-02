/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { 
  X, 
  Moon, 
  Sun, 
  Eye, 
  Sparkles, 
  ShieldCheck, 
  BatteryCharging, 
  Palette, 
  Check,
  Smartphone,
  Sliders,
  Flame,
  Info
} from 'lucide-react';
import { useTheme, ThemeMode, ContrastLevel } from '../../context/ThemeContext';

export const SettingsModal: React.FC = () => {
  const { 
    themeMode, 
    isDarkMode, 
    eyeComfortWarmth, 
    contrastLevel, 
    setThemeMode, 
    toggleDarkMode, 
    setEyeComfortWarmth, 
    setContrastLevel, 
    isSettingsModalOpen, 
    closeSettingsModal 
  } = useTheme();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSettingsModalOpen) {
        closeSettingsModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsModalOpen, closeSettingsModal]);

  if (!isSettingsModalOpen) return null;

  return (
    <div 
      id="settings-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSettingsModal();
      }}
      dir="rtl"
    >
      <div 
        id="settings-modal-card"
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl sm:rounded-3xl border border-white/10 bg-[#0e111a] text-slate-100 shadow-2xl animate-zoom-in scrollbar-thin scrollbar-thumb-white/10 p-4 sm:p-5 space-y-4"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500/20 to-rose-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-lg shrink-0">
              <Sliders size={18} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5 flex-wrap">
                <span>إعدادات المظهر والوضع الليلي (Dark Mode)</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono">
                  UI V2
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                ضبط يدوي متقدم للألوان، تباين النصوص وتخفيف الإشعاع لراحة العين أثناء الاستخدام الليلي
              </p>
            </div>
          </div>

          <button
            onClick={closeSettingsModal}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label="إغلاق نافذة الإعدادات"
          >
            <X size={18} />
          </button>
        </div>

        {/* SECTION 1: MASTER QUICK DARK MODE TOGGLE */}
        <div className="p-3 sm:p-4 rounded-2xl border border-rose-500/20 bg-gradient-to-l from-rose-950/30 via-slate-900/60 to-black/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 transition-transform ${
              isDarkMode ? 'bg-indigo-600/30 text-amber-400 border border-indigo-500/40' : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            }`}>
              {isDarkMode ? <Moon size={20} className="animate-pulse-slow" /> : <Sun size={20} className="animate-spin-slow" />}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-xs sm:text-sm font-extrabold text-white">
                  تبديل الوضع الليلي (Dark Mode)
                </h3>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                  isDarkMode 
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' 
                    : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                }`}>
                  {isDarkMode ? 'مُفعّل حالياً 🌙' : 'الوضع العادي ☀️'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                {isDarkMode 
                  ? 'تم تقليل شدة الإضاءة وتفعيل درجات السواد المريحة لشبكية العين في الظلام.' 
                  : 'الوضع الكلاسيكي العنابي، يمكنك تفعيل الوضع الليلي لتخفيف إجهاد العين ليلاً.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleDarkMode}
            className={`px-4 py-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shrink-0 active:scale-95 ${
              isDarkMode
                ? 'bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white'
                : 'bg-gradient-to-l from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white'
            }`}
          >
            {isDarkMode ? (
              <>
                <Sun size={15} />
                <span>العودة للوضع العادي</span>
              </>
            ) : (
              <>
                <Moon size={15} />
                <span>تفعيل الوضع الليلي الآن</span>
              </>
            )}
          </button>
        </div>

        {/* SECTION 2: THREE SELECTABLE THEME MODES */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
              <Palette size={15} className="text-amber-400" />
              <span>أنماط الوضع المظلم والراحة البصرية</span>
            </h4>
            <span className="text-[10px] sm:text-[11px] text-slate-400">اختر النمط الأنسب لبيئة إضاءة غرفتك</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Mode 1: Eye-Comfort Dark */}
            <button
              type="button"
              onClick={() => setThemeMode('dark-comfort')}
              className={`p-3 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 relative cursor-pointer group ${
                themeMode === 'dark-comfort'
                  ? 'bg-[#151929] border-sky-400 shadow-lg shadow-sky-950/50 ring-2 ring-sky-500/30'
                  : 'bg-[#101420]/80 border-white/10 hover:border-sky-500/40 hover:bg-[#151a2a]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
                  <Eye size={15} />
                </div>
                {themeMode === 'dark-comfort' && (
                  <span className="w-4 h-4 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center">
                    <Check size={11} className="stroke-[3]" />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h5 className="font-extrabold text-xs text-white">الوضع الليلي المريح للعين</h5>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold inline-block mt-1">
                  موصى به لراحة العين ✨
                </span>
                <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                  خلفيات كحلية فحمة متوازنة تمنع التوهج وتوفر تبايناً ناعماً ومريحاً في الظلام.
                </p>
              </div>
            </button>

            {/* Mode 2: AMOLED Pure Black */}
            <button
              type="button"
              onClick={() => setThemeMode('dark-amoled')}
              className={`p-3 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 relative cursor-pointer group ${
                themeMode === 'dark-amoled'
                  ? 'bg-black border-amber-400 shadow-lg shadow-amber-950/50 ring-2 ring-amber-500/30'
                  : 'bg-black/80 border-white/10 hover:border-amber-500/40 hover:bg-black/95'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  <BatteryCharging size={15} />
                </div>
                {themeMode === 'dark-amoled' && (
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center">
                    <Check size={11} className="stroke-[3]" />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h5 className="font-extrabold text-xs text-white">سواد AMOLED حالك</h5>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold inline-block mt-1">
                  أسود 100% وتوفير شاشة 🔋
                </span>
                <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                  سواد تام بدون بكسلات مضيئة، رائع لشاشات OLED في الغرف المعتمة جداً.
                </p>
              </div>
            </button>

            {/* Mode 3: Classic Burgundy */}
            <button
              type="button"
              onClick={() => setThemeMode('classic')}
              className={`p-3 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 relative cursor-pointer group ${
                themeMode === 'classic'
                  ? 'bg-[#2b0512] border-rose-400 shadow-lg shadow-rose-950/50 ring-2 ring-rose-500/30'
                  : 'bg-[#1b030b]/80 border-white/10 hover:border-rose-500/40 hover:bg-[#22040e]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                  <Flame size={15} />
                </div>
                {themeMode === 'classic' && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-slate-950 flex items-center justify-center">
                    <Check size={11} className="stroke-[3]" />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h5 className="font-extrabold text-xs text-white">الوضع العنابي الملكي</h5>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold inline-block mt-1">
                  هوية نيو فون الأصلية 👑
                </span>
                <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                  تدرجات العنابي والمارون والذهب الفاخرة التي تميز المتجر.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* SECTION 3: ADVANCED EYE-COMFORT & CONTRAST TUNING */}
        <div className="p-3 sm:p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
          <div className="border-b border-white/10 pb-2 flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
              <Eye size={15} className="text-amber-400" />
              <span>ضبط تباين الألوان والضوء الأزرق لراحة العين</span>
            </h4>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <ShieldCheck size={12} />
              <span>معايير الراحة البصرية</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Contrast level control */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">
                مستوى تباين النصوص والحدود:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setContrastLevel('soft')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    contrastLevel === 'soft'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  ناعم (للسرير 🛏️)
                </button>
                <button
                  type="button"
                  onClick={() => setContrastLevel('normal')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    contrastLevel === 'normal'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  متوازن (قياسي ⚖️)
                </button>
                <button
                  type="button"
                  onClick={() => setContrastLevel('high')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    contrastLevel === 'high'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  عالي (وضوح 🔍)
                </button>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                {contrastLevel === 'soft' && 'يخفف حدة الحواف والنصوص لمنع انبهار العين أثناء القراءة الطويلة في العتمة.'}
                {contrastLevel === 'normal' && 'توازن مثالي بين وضوح الخطوط وسهولة القراءة بدون أي إجهاد.'}
                {contrastLevel === 'high' && 'أقصى درجات الوضوح والتباين لقراءة سريعة حتى في الإضاءة المحيطية الخافتة.'}
              </p>
            </div>

            {/* Blue light / warm filter toggle */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">
                فلتر تخفيف الضوء الأزرق (Warm Anti-Glare):
              </label>
              <div 
                onClick={() => setEyeComfortWarmth(!eyeComfortWarmth)}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  eyeComfortWarmth 
                    ? 'bg-amber-500/15 border-amber-400/50' 
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-3.5 h-3.5 rounded-full ${eyeComfortWarmth ? 'bg-amber-400' : 'bg-slate-600'}`} />
                  <span className="text-xs font-bold text-white">دفء الشاشة الليلي</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  eyeComfortWarmth ? 'bg-amber-400 text-slate-950 font-black' : 'bg-white/10 text-slate-400'
                }`}>
                  {eyeComfortWarmth ? 'شغال' : 'معطل'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                يضفي لمسة كهرمانية دافئة على الشاشة لمنع الأرق وإجهاد القرنية قبل النوم.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 4: LIVE CONTRAST & ERGONOMIC PREVIEW CARD */}
        <div className="p-3 rounded-2xl bg-black/50 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span className="font-bold flex items-center gap-1.5">
              <Sparkles size={13} className="text-amber-400" />
              <span>معاينة حية لراحة العين والتباين الحالي:</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <ShieldCheck size={11} />
              <span>WCAG AA Anti-Glare Validated</span>
            </span>
          </div>

          <div className="p-3 rounded-xl border border-white/10 bg-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-white">باقة شحن ألعاب / صيانة شاشة</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-bold">
                  خصم 25%
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-300">
                هذا النص يوضح كيف تبدو الخطوط والأسعار في المتجر مع ضبط التباين الحالي.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-black text-amber-400">15,000 د.ع</span>
              <button 
                type="button"
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black pointer-events-none"
              >
                شراء مباشر
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2.5 border-t border-white/10">
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400">
            <Info size={12} className="text-slate-500 shrink-0" />
            <span>يتم حفظ جميع التفضيلات تلقائياً في جهازك وحسابك الشخصي.</span>
          </div>

          <button
            type="button"
            onClick={closeSettingsModal}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-gradient-to-l from-rose-600 via-rose-500 to-amber-500 hover:brightness-110 text-white font-black text-xs transition-all shadow-lg cursor-pointer"
          >
            تم الحفظ وإغلاق الإعدادات ✓
          </button>
        </div>

      </div>
    </div>
  );
};
