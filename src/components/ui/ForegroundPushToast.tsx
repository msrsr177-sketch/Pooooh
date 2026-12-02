/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BellRing, X, ArrowLeft } from 'lucide-react';
import { ForegroundPushPayload } from '../../utils/fcmService';

interface ForegroundPushToastProps {
  message: ForegroundPushPayload | null;
  onClose: () => void;
  onAction?: (msg: ForegroundPushPayload) => void;
}

export const ForegroundPushToast: React.FC<ForegroundPushToastProps> = ({
  message,
  onClose,
  onAction,
}) => {
  if (!message) return null;

  return (
    <div
      id="fcm-foreground-toast"
      className="fixed top-14 inset-x-3 sm:inset-x-auto sm:left-4 sm:max-w-sm z-50 animate-fade-in"
      dir="rtl"
    >
      <div
        onClick={() => {
          if (onAction) onAction(message);
          onClose();
        }}
        className="relative flex items-start gap-2.5 p-3 rounded-xl bg-[#24040e]/95 border border-amber-400/40 shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md cursor-pointer hover:border-amber-400/70 transition-colors text-right"
      >
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
          <BellRing size={17} />
        </div>

        <div className="flex-1 min-w-0 space-y-0.5">
          <h4 className="text-[13px] font-bold text-white leading-snug">
            {message.title}
          </h4>
          {message.body && (
            <p className="text-[12px] text-rose-100/85 leading-snug line-clamp-2">
              {message.body}
            </p>
          )}
          {(message.category || message.productId || message.url) && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 pt-0.5">
              <span>عرض التفاصيل</span>
              <ArrowLeft size={12} />
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="p-1 rounded-lg text-rose-200/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          aria-label="إغلاق الإشعار"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
