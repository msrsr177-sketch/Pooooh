/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Store, 
  MessageCircle, 
  Send, 
  ArrowLeft, 
  Sparkles, 
  CheckCircle2,
  ChevronLeft
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Stores: React.FC = React.memo(() => {
  const { investorStores, navigateTo, setSelectedStoreId } = useStore();

  const handleEnterStore = (storeId: string) => {
    setSelectedStoreId(storeId);
    navigateTo('store-detail');
  };

  return (
    <div id="investor-stores-page" className="space-y-2 sm:space-y-4 text-right font-sans animate-fade-in pb-6" dir="rtl">
      
      {/* Intro Header Section */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-3xl border border-white/8 bg-gradient-to-l from-[#170e3a]/75 via-[#0d0724]/90 to-[#04010e]/75 p-2 sm:p-5 shadow-2xl">
        <div className="absolute top-0 left-0 w-28 h-28 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-28 h-28 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 sm:gap-3.5 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-full text-[10px] sm:text-[11px] font-bold text-amber-400 mb-1">
              <Sparkles size={11} />
              <span>مساحة شركاء نيو فون</span>
            </div>
            <h2 className="text-sm sm:text-xl font-black text-white flex items-center gap-1.5">
              <span>متاجر المستثمرين المعتمدة 🏪</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 max-w-2xl leading-relaxed">
              يسعدنا في نيو فون تقديم هؤلاء الشركاء المستثمرين الموثوقين. جميع المتاجر هنا مرخصة وتخضع لشروط حماية وضمان المستهلك الخاصة بالمنصة؛ تصفح حزمهم الحصرية وتواصل معهم مباشرة لمزيد من التفاصيل والخصومات الخاصة.
            </p>
          </div>
          <button
            onClick={() => navigateTo('home')}
            className="h-8 sm:h-9 flex items-center gap-1.5 px-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer self-end md:self-auto justify-center"
          >
            <span>العودة للرئيسية</span>
            <ArrowLeft size={12} />
          </button>
        </div>
      </div>

      {investorStores.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-6 sm:p-9 rounded-2xl border border-white/6 bg-white/2 backdrop-blur block text-center space-y-2.5">
          <Store className="w-10 h-10 text-slate-600 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-300">يتوفر هذا القسم قريبا 🏪</h3>
          <p className="text-xs text-slate-500 max-w-sm">
            نحن بصدد إطلاق مساحة المتاجر التابعة للمستثمرين الشركاء. ترقبوا باقة مميزة جداً من المتاجر قريباً!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 cv-auto">
          {investorStores.map((store) => (
            <div 
              key={store.id}
              className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-white/8 bg-gradient-to-br from-[#0c1236]/75 to-[#050920]/90 hover:border-amber-400/35 transition-colors duration-200 p-2 sm:p-4 flex flex-col justify-between"
            >
              <div className="space-y-1.5 sm:space-y-3">
                {/* Image and basic headers */}
                <div className="flex flex-col xs:flex-row items-center xs:items-start gap-2 xs:gap-3 text-center xs:text-right">
                  <div className="relative w-11 h-11 sm:w-13 sm:h-13 rounded-xl overflow-hidden border border-white/10 flex-shrink-0 bg-slate-950">
                    <img 
                      src={store.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=150&auto=format&fit=crop'} 
                      alt={store.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/10" />
                  </div>
                  <div className="space-y-0.5 min-w-0 w-full">
                    <div className="flex items-center justify-center xs:justify-start gap-1">
                      <h3 className="font-extrabold text-xs sm:text-sm text-white group-hover:text-amber-400 transition-colors line-clamp-2 leading-tight">
                        {store.name}
                      </h3>
                      <CheckCircle2 size={11} className="text-sky-400 shrink-0" />
                    </div>
                    <p className="text-[10px] sm:text-xs text-amber-500/90 font-bold flex items-center justify-center xs:justify-start gap-1">
                      <span>المالك:</span>
                      <span className="text-slate-300 font-medium truncate">{store.ownerName}</span>
                    </p>
                  </div>
                </div>

                <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed min-h-[26px] sm:min-h-[34px] font-medium line-clamp-3">
                  {store.description}
                </p>

                {/* Direct Contact links */}
                <div className="flex flex-wrap gap-1 justify-center xs:justify-start pt-0.5">
                  {store.whatsapp && (
                    <a 
                      href={`https://wa.me/${store.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/15 text-[10px] font-bold transition-colors"
                    >
                      <MessageCircle size={11} />
                      <span>واتساب</span>
                    </a>
                  )}
                  {store.telegram && (
                    <a 
                      href={`https://t.me/${store.telegram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/15 text-[10px] font-bold transition-colors"
                    >
                      <Send size={11} />
                      <span>تليجرام</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Enter Store block */}
              <div className="pt-2 mt-2 border-t border-white/6 flex flex-col xs:flex-row items-center justify-between gap-1.5 text-center xs:text-right">
                <span className="text-[9px] text-slate-500 font-bold">
                  تاريخ الانضمام: {store.createdAt ? new Date(store.createdAt).toLocaleDateString('ar-IQ') : 'حديثاً'}
                </span>
                <button
                  onClick={() => handleEnterStore(store.id)}
                  className="w-full xs:w-auto h-8 flex items-center justify-center gap-1 px-2.5 bg-gradient-to-l from-amber-500 to-yellow-500 hover:brightness-110 active:scale-[0.98] text-slate-950 rounded-lg text-xs font-black transition-all cursor-pointer shadow-lg shadow-black/25"
                >
                  <span>دخول المتجر 🏪</span>
                  <ChevronLeft size={12} className="animate-pulse" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
});
