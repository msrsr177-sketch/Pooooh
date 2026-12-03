import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'sidebar';
  onAfterAction?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  onAfterAction,
}) => {
  const { isInstallable, isInstalled, isIOS, isNative, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || isNative) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      if (onAfterAction) onAfterAction();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      {variant === 'compact' ? (
        <button
          id="header-pwa-install-button"
          type="button"
          onClick={handleInstallClick}
          className="h-7 sm:h-8 px-1.5 sm:px-2 flex items-center justify-center gap-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer active:scale-95 shrink-0 whitespace-nowrap"
          title="تثبيت تطبيق نيو فون على جهازك للعمل بدون إنترنت"
          aria-label="تثبيت التطبيق"
        >
          <Download size={13} className="text-amber-400 shrink-0" />
          <span className="hidden sm:inline">تثبيت</span>
        </button>
      ) : (
        <button
          id="sidebar-pwa-install-button"
          type="button"
          onClick={handleInstallClick}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-200 hover:text-white transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2 text-right">
            <div className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
              <Smartphone size={14} />
            </div>
            <div>
              <span className="text-[11px] font-black block text-rose-100">تثبيت تطبيق نيو فون 📲</span>
              <span className="text-[9px] text-rose-300/75">افتح المتجر وتصفح الأسعار حتى بدون إنترنت</span>
            </div>
          </div>
          <Download size={14} className="text-rose-400 shrink-0" />
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm text-right"
          dir="rtl"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-[#1a030b] p-5 shadow-2xl space-y-4 text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone size={18} className="text-amber-400" />
                <h3 className="text-sm font-black text-white">تثبيت تطبيق نيو فون على الآيفون</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-200 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Share size={16} className="text-sky-400 shrink-0 mt-0.5" />
                <p>
                  1. اضغط على زر <strong className="text-white">مشاركة (Share)</strong> في شريط متصفح Safari بالأسفل.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <PlusSquare size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <p>
                  2. مرر للأسفل واختر <strong className="text-white">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black cursor-pointer"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
