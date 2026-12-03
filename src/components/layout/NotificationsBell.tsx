/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Bell, Tag, Sparkles, ArrowLeft, Flame, Copy, Check, X, Clock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { NotificationItem } from '../../types';
import { 
  isNativePlatform, 
  getNotificationPermission, 
  requestNotificationPermission, 
  openNativeAppSettings,
  subscribeOneSignalPermissionChange,
  ONESIGNAL_PERMISSION_GRANTED_EVENT,
  formatNotificationTime
} from '../../utils/notificationsHelper';

export const NotificationsBell: React.FC = () => {
  const { navigateTo, setActiveProductDetail, notifications, products } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [permission, setPermission] = useState<string>('default');
  const [isInIframe, setIsInIframe] = useState<boolean>(false);

  // Check OneSignal / native permission status and listen for updates
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFrame = window.self !== window.top && !isNativePlatform();
    setIsInIframe(isFrame);
    if (window.__oneSignalReady && window.OneSignal?.Notifications?.permission) {
      setPermission('granted');
    } else {
      getNotificationPermission().then(setPermission);
    }

    const unsubscribe = subscribeOneSignalPermissionChange((granted) => {
      if (granted) setPermission('granted');
    });
    return unsubscribe;
  }, [isOpen]);

  // Set initial unread count based on notifications length on mount
  useEffect(() => {
    // Show up to 3 as unread initially or matching notifications count
    if (notifications.length > 0) {
      const lastChecked = localStorage.getItem('bumastore_notifs_checked_count');
      const loadedCount = lastChecked ? parseInt(lastChecked) : 0;
      if (notifications.length > loadedCount) {
        setUnreadCount(notifications.length - loadedCount);
      }
    }
  }, [notifications]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined') return;

    if (isNativePlatform()) {
      const current = await getNotificationPermission();
      if (current === 'denied') {
        openNativeAppSettings();
        return;
      }
      const res = await requestNotificationPermission();
      setPermission(res);
      if (res !== 'granted') {
        openNativeAppSettings();
      }
      return;
    }

    if (!('Notification' in window)) {
      return;
    }

    try {
      let granted = false;
      if (window.__oneSignalReady && window.OneSignal?.Notifications) {
        await window.OneSignal.Notifications.requestPermission();
        granted =
          Boolean(window.OneSignal.Notifications.permission) ||
          ('Notification' in window && window.Notification.permission === 'granted');
        setPermission(granted ? 'granted' : window.Notification.permission);
      } else {
        const res = await requestNotificationPermission();
        setPermission(res);
        granted = Boolean(window.__oneSignalReady && window.OneSignal?.Notifications?.permission) || res === 'granted';
      }

      if (granted) {
        window.dispatchEvent(new CustomEvent(ONESIGNAL_PERMISSION_GRANTED_EVENT));
        try {
          new window.Notification("📱 نيو فون - تم تفعيل الإشعارات!", {
            body: "تم تفعيل التنبيهات الفورية للعروض والخدمات مباشرة على جهازك! 🚀",
          });
        } catch (_) {}
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0); // Mark all as read when opened
      localStorage.setItem('bumastore_notifs_checked_count', notifications.length.toString());
    }
  };

  const handleActionClick = (notif: NotificationItem) => {
    setIsOpen(false);
    
    if (notif.productId) {
      const foundProduct = products.find((p) => p.id === notif.productId);
      if (foundProduct) {
        setActiveProductDetail(foundProduct);
      } else if (notif.category) {
        navigateTo('category', notif.category);
      }
    } else if (notif.category) {
      navigateTo('category', notif.category);
    }
  };

  const copyToClipboard = (e: React.MouseEvent, code: string, id: string) => {
    e.stopPropagation(); // Prevent triggering notification item action click
    navigator.clipboard.writeText(code).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <div className="relative text-right" ref={containerRef} id="notifications-bell-wrapper">
      
      {/* TRIGGER BELL BUTTON */}
      <button
        onClick={handleToggle}
        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg transition-colors relative cursor-pointer ${
          isOpen
            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            : 'text-slate-300 hover:bg-white/8 hover:text-white'
        }`}
        title="الخصومات والإشعارات"
        aria-label="عرض شعارات الخصومات والعروض الفعالة"
      >
        <Bell size={15} className={unreadCount > 0 ? 'animate-bounce' : ''} />
        
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -left-0.5 bg-rose-500 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-[#09102c] shadow tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {/* BACKDROP SCREEN FOR MOBILE FOCUS AND CLOSING */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-[#020512]/60 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* DROPDOWN BOX */}
      {isOpen && (
        <div 
          className="fixed inset-x-3 top-[52px] mx-auto max-w-[360px] xs:max-w-sm sm:max-w-md md:absolute md:inset-auto md:left-0 md:mt-3 md:w-[410px] rounded-2xl md:rounded-3xl bg-[#09102c]/98 border border-white/10 shadow-2xl backdrop-blur-md overflow-hidden z-20 text-right animate-fade-in flex flex-col"
          style={{ right: 'auto' }}
        >
          {/* Header */}
          <div className="p-4 border-b border-white/8 bg-slate-950/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              <h4 className="font-extrabold text-xs sm:text-sm text-white">إشعارات وعروض نيو فون 📱</h4>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-amber-500/15 text-amber-400 px-2.5 py-0.5 rounded-full font-bold">
                نشطة الآن ({notifications.length})
              </span>
              <button 
                onClick={() => setIsOpen(false)} 
                className="p-1 text-slate-400 hover:text-white md:hidden"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Inline Notification Permission status bar in Bell Dropdown */}
          <div className="px-4 py-2.5 bg-slate-950/70 border-b border-white/5 flex items-center justify-between gap-1.5 text-[10px]" dir="rtl">
            {permission === 'granted' ? (
              <span className="text-emerald-400 font-extrabold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shrink-0" />
                <span>الإشعارات الفورية نشطة ومفعلة 🔔</span>
              </span>
            ) : (
              <div className="flex items-center justify-between w-full gap-2">
                <span className="text-amber-400 font-bold">التنبيهات الفورية غير نشطة 🔕</span>
                {isNativePlatform() ? (
                  <button
                    onClick={() => {
                      openNativeAppSettings();
                      setIsOpen(false);
                    }}
                    className="bg-amber-550 hover:bg-amber-600 text-slate-950 font-black px-2.5 py-1 rounded transition-all cursor-pointer shrink-0 text-[9px] flex items-center gap-1 animate-pulse"
                  >
                    ⚙️ ضبط الإذن
                  </button>
                ) : isInIframe ? (
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-2.5 py-1 rounded transition-all shrink-0 text-[9px] text-center"
                  >
                    تبويب مستقل 🚀
                  </a>
                ) : (
                  <button
                    onClick={handleRequestPermission}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-black px-2.5 py-1 rounded transition-all cursor-pointer shrink-0"
                  >
                    تفعيل اﻵن ✨
                  </button>
                )}
              </div>
            )}
          </div>

          {/* List items */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-white/5 scrollbar-thin">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-450 text-xs font-bold leading-normal">
                لا توجد إشعارات أو عروض نشطة حالياً.
              </div>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif.id}
                  className="p-4 hover:bg-white/5 active:bg-white/10 transition-colors flex items-start gap-4 group cursor-pointer border-r-2 border-transparent hover:border-amber-500/50"
                  onClick={() => handleActionClick(notif)}
                >
                  {/* Visual indicator icon */}
                  <div 
                    className="p-3 rounded-xl shrink-0 mt-1 transition-all group-hover:scale-105" 
                    style={{ backgroundColor: 'rgba(245, 158, 11, 0.08)' }}
                  >
                    {notif.iconType === 'discount' && <Flame size={18} className="text-rose-500 animate-pulse" />}
                    {notif.iconType === 'gift' && <Tag size={18} className="text-amber-400" />}
                    {notif.iconType === 'new' && <Sparkles size={18} className="text-teal-400" />}
                  </div>

                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-md truncate ${notif.badgeColor}`}>
                        {notif.badge}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400/90 font-medium whitespace-nowrap shrink-0 tabular-nums"
                        dir="rtl"
                      >
                        <Clock size={11} className="text-slate-400/80 shrink-0" />
                        <span>{formatNotificationTime(notif)}</span>
                      </span>
                    </div>
                    
                    <h5 className="font-extrabold text-xs sm:text-[13px] text-white group-hover:text-amber-400 transition-colors leading-snug">
                      {notif.title}
                    </h5>
                    
                    <p className="text-[11px] text-slate-350 leading-relaxed font-semibold">
                      {notif.desc}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {/* Promo coupon tag if any with clickable copy */}
                      {notif.code ? (
                        <button
                          onClick={(e) => copyToClipboard(e, notif.code!, notif.id)}
                          className="inline-flex items-center gap-1.5 bg-[#030617] hover:bg-amber-500/10 hover:border-amber-500/20 px-2.5 py-1 rounded-lg border border-white/5 transition-all text-right group/btn"
                          title="اضغط لنسخ الكوبون"
                        >
                          <span className="text-[9px] text-slate-450 font-bold">كوبون:</span>
                          <span className="text-[11px] text-yellow-500 font-mono font-black tracking-wide leading-none">{notif.code}</span>
                          <div className="border-r border-white/10 h-3.5 mx-0.5" />
                          {copiedId === notif.id ? (
                            <span className="text-[9px] text-emerald-400 font-extrabold flex items-center gap-0.5 animate-pulse">
                              <Check size={10} />
                              <span>تم النسخ!</span>
                            </span>
                          ) : (
                            <span className="text-slate-500 group-hover/btn:text-amber-400 transition-colors">
                              <Copy size={10} />
                            </span>
                          )}
                        </button>
                      ) : (
                        <div />
                      )}

                      {/* Action Link indicator */}
                      <div className="flex items-center gap-1 text-[11px] text-amber-500 font-black pt-1 group-hover:text-amber-400 transition-colors">
                        <span>اشحن اﻵن</span>
                        <ArrowLeft size={11} className="group-hover:-translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer banner */}
          <div className="p-3 bg-slate-950/70 border-t border-white/5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-300 font-bold">
              💡 اضغط على أي عرض لفتح صفحة الشراء
            </span>
            <button
              onClick={() => {
                setIsOpen(false);
                window.dispatchEvent(new CustomEvent('open-offers-popup'));
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-[10px] font-black cursor-pointer transition-all active:scale-95 flex items-center gap-1"
            >
              <Sparkles size={11} className="text-amber-400" />
              <span>لوحة الخصومات 🏷️</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
