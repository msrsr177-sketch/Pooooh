/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { History, ShieldAlert, CheckCircle2, Clock, RotateCcw, ArrowRight, ClipboardCheck, ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';

export const OrderHistory: React.FC = () => {
  const { orders, navigateTo } = useStore();
  const [ticker, setTicker] = useState(0);

  // Force re-render every 5 seconds to show simulated process stages
  useEffect(() => {
    const interval = setInterval(() => {
      setTicker((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Determine order status step based on actual status or simulated time
  const getOrderActualOrSimulatedStep = (order: Order) => {
    // If the order has an actual status of COMPLETED, FAILED, CHARGING, or PROCESSING, use it!
    if (order.status && order.status !== 'PENDING') {
      if (order.status === 'COMPLETED') {
        return {
          step: 4,
          label: 'اكتمل الشحن بنجاح! 📱✨',
          color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
          progress: 'w-full bg-emerald-500'
        };
      } else if (order.status === 'CHARGING') {
        return {
          step: 3,
          label: 'جاري الشحن التلقائي التراكمي',
          color: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
          progress: 'w-3/4 bg-violet-500'
        };
      } else if (order.status === 'PROCESSING') {
        return {
          step: 2,
          label: 'جاري فحص الـ ID والمعطيات',
          color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
          progress: 'w-2/4 bg-blue-500'
        };
      } else if (order.status === 'FAILED') {
        return {
          step: 0,
          label: 'فشل الشحن / الطلب مرفوض ❌',
          color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
          progress: 'w-full bg-rose-500'
        };
      }
    }

    // Default simulation based on elapsed time matching the 5-sec ticker updates
    const elapsedMs = Date.now() - new Date(order.date).getTime();
    const elapsedSec = elapsedMs / 1000;

    if (elapsedSec < 15) {
      return {
        step: 1,
        label: 'تم تسجيل الطلب في الخادم',
        color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
        progress: 'w-1/4 bg-amber-500'
      };
    } else if (elapsedSec < 35) {
      return {
        step: 2,
        label: 'جاري فحص الـ ID والمعطيات',
        color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
        progress: 'w-2/4 bg-blue-500'
      };
    } else if (elapsedSec < 55) {
      return {
        step: 3,
        label: 'جاري الشحن التلقائي التراكمي',
        color: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
        progress: 'w-3/4 bg-violet-500'
      };
    } else {
      return {
        step: 4,
        label: 'اكتمل الشحن بنجاح! 📱✨',
        color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
        progress: 'w-full bg-emerald-500'
      };
    }
  };

  if (orders.length === 0) {
    return (
      <div id="buma-empty-history-view" className="py-20 text-center max-w-md mx-auto space-y-4 text-right">
        <div className="mx-auto w-16 h-16 bg-slate-50 border border-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
          <History size={28} />
        </div>
        <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-lg text-center">لا توجد طلبات سابقة بعد 📱</h3>
        <p className="text-xs text-slate-400 dark:text-slate-550 leading-relaxed text-center">
          سجل صفقات الشحن واثبت طلب المشتريات لتتمكن من تتبع شحناتك الحية ثانية بثانية مباشرة من هنا.
        </p>
        <div className="flex justify-center pt-2">
          <button
            onClick={() => navigateTo('home')}
            className="bg-amber-500 hover:bg-amber-600 font-extrabold text-xs px-6 py-3 rounded-xl text-white transition-all cursor-pointer shadow-md"
          >
            بدء التسوق بالمتجر
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="buma-history-view" className="space-y-8 pb-16 text-right">
      
      {/* Header section with back button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-white/5 backdrop-blur-md font-sans">
        <div className="text-right flex items-center gap-2">
          <History size={22} className="text-amber-500 shrink-0" />
          <div>
            <h2 className="text-base sm:text-lg font-black text-amber-500">
              تتبع مسار طلبيات نيو فون 📱
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              شاهد فواتيرك وتتبع عملية الشحن التلقائي الفوري لمعرفات اللاعبين والبرامج بحدث زمني متصل.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigateTo('home')}
          className="w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-white/5 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <span>الرجوع للرئيسية ⬅️</span>
        </button>
      </div>

      {/* Orders pipeline listings */}
      <div className="space-y-6">
        {orders.map((order) => {
          const statusStep = getOrderActualOrSimulatedStep(order);
          const orderDateLocal = new Date(order.date).toLocaleDateString();
          const orderTimeLocal = new Date(order.date).toLocaleTimeString();

          return (
            <div
              key={order.id}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5"
            >
              {/* Header card details */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-50 dark:border-slate-800/60 text-right">
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-black text-slate-800 dark:text-slate-200">معرف طلب نيو فون:</span>
                    <span className="font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 font-extrabold px-2.5 py-0.5 rounded text-xs select-all">
                      {order.id}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    تاريخ الفاتورة: {orderDateLocal} في {orderTimeLocal}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Human status step badge */}
                  <span className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold border ${statusStep.color}`}>
                    {statusStep.label}
                  </span>

                  <div className="text-right">
                    <span className="text-[9px] text-slate-400 block">إجمالي كلفة الفاتورة:</span>
                    <span className="text-sm font-black text-amber-600 dark:text-amber-500 font-sans">
                      {order.totalPrice.toLocaleString()} د.ع
                    </span>
                  </div>
                </div>

              </div>

              {/* Items listing included under the transaction order */}
              <div className="space-y-3">
                <span className="block text-[10px] font-extrabold text-slate-400">الباقات والخدمات المشحونة:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dotted border-slate-200 dark:border-slate-800 flex items-center gap-3"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-10 h-10 object-cover rounded-lg"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-slate-700 dark:text-slate-350 truncate">
                          {item.product.name}
                        </h4>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                          <span>الكمية: {item.quantity}</span>
                          <span>•</span>
                          <span>المجموع: {(item.product.price * item.quantity).toLocaleString()} د.ع</span>
                        </div>
                        
                        {/* Custom player credentials */}
                        {item.customFields && Object.keys(item.customFields).length > 0 && (
                          <div className="text-[9px] text-amber-600 dark:text-amber-400 mt-1 line-clamp-1 truncate font-mono">
                            {Object.entries(item.customFields).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* LIVE PROGRESS STEP BAR */}
              <div className="space-y-2 pt-2 text-right">
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>تم التسجيل 📝</span>
                  <span className={statusStep.step >= 2 ? 'text-amber-500' : ''}>فحص الـ ID 🔍</span>
                  <span className={statusStep.step >= 3 ? 'text-violet-500' : ''}>الشحن الجاري 🤖</span>
                  <span className={statusStep.step >= 4 ? 'text-emerald-500' : ''}>اكتمل الشحن 📱✨</span>
                </div>
                
                {/* Visual Pipeline Bar */}
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                  <div className={`h-full rounded-full transition-all duration-1000 ${statusStep.progress}`} />
                </div>

                <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1">
                  <span>اسم المستحق بالطلب: <span className="font-bold text-slate-600 dark:text-slate-300">{order.customerName}</span></span>
                  <span className="flex items-center gap-1">
                    <Clock size={10} className="text-amber-500 animate-spin" />
                    <span>يتم التحديث والتحقق تلقائياً لآيدي اللاعبين كل 5 ثوانٍ</span>
                  </span>
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
