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

export const Stores: React.FC = () => {
  const { investorStores, navigateTo, setSelectedStoreId } = useStore();

  const handleEnterStore = (storeId: string) => {
    setSelectedStoreId(storeId);
    navigateTo('store-detail');
  };

  return (
    <div id="investor-stores-page" className="space-y-8 text-right font-sans animate-fade-in" dir="rtl">
      
      {/* Intro Header Section */}
      <div className="relative overflow-hidden rounded-3xl border border-white/8 bg-gradient-to-l from-[#170e3a]/75 via-[#0d0724]/90 to-[#04010e]/75 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-xs font-bold text-amber-400 mb-3">
              <Sparkles size={12} />
              <span>مساحة شركاء نيو فون</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
              <span>متاجر المستثمرين المعتمدة 🏪</span>
            </h2>
            <p className="text-xs text-slate-400 mt-2 max-w-2xl leading-relaxed">
              يسعدنا في نيو فون تقديم هؤلاء الشركاء المستثمرين الموثوقين. جميع المتاجر هنا مرخصة وتخضع لشروط حماية وضمان المستهلك الخاصة بالمنصة؛ تصفح حزمهم الحصرية وتواصل معهم مباشرة لمزيد من التفاصيل والخصومات الخاصة.
            </p>
          </div>
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer self-stretch sm:self-auto justify-center"
          >
            <span>العودة للرئيسية</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </div>

      {investorStores.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 rounded-3xl border border-white/6 bg-white/2 backdrop-blur block text-center space-y-4">
          <Store className="w-16 h-16 text-slate-600 animate-pulse" />
          <h3 className="text-base font-bold text-slate-300">يتوفر هذا القسم قريبا 🏪</h3>
          <p className="text-xs text-slate-500 max-w-sm">
            نحن بصدد إطلاق مساحة المتاجر التابعة للمستثمرين الشركاء. ترقبوا باقة مميزة جداً من المتاجر قريباً!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {investorStores.map((store) => (
            <div 
              key={store.id}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/8 bg-gradient-to-br from-[#0c1236]/70 to-[#050920]/90 hover:border-amber-400/35 transition-all duration-300 p-3.5 sm:p-6 flex flex-col justify-between"
            >
              <div className="space-y-3 sm:space-y-4">
                {/* Image and basic headers */}
                <div className="flex flex-col xs:flex-row items-center xs:items-start gap-2.5 xs:gap-4 text-center xs:text-right">
                  <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl overflow-hidden border border-white/10 flex-shrink-0 bg-slate-950">
                    <img 
                      src={store.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=150&auto=format&fit=crop'} 
                      alt={store.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-black/10" />
                  </div>
                  <div className="space-y-0.5 sm:space-y-1 min-w-0 w-full">
                    <div className="flex items-center justify-center xs:justify-start gap-1">
                      <h3 className="font-extrabold text-xs sm:text-base text-white group-hover:text-amber-400 transition-colors line-clamp-2 leading-tight">
                        {store.name}
                      </h3>
                      <CheckCircle2 size={12} className="text-sky-400 shrink-0" />
                    </div>
                    <p className="text-[10px] sm:text-xs text-amber-500/90 font-bold flex items-center justify-center xs:justify-start gap-1">
                      <span>المالك:</span>
                      <span className="text-slate-300 font-medium truncate">{store.ownerName}</span>
                    </p>
                  </div>
                </div>

                <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed min-h-[30px] sm:min-h-[40px] font-medium line-clamp-3">
                  {store.description}
                </p>

                {/* Direct Contact links */}
                <div className="flex flex-wrap gap-1.5 justify-center xs:justify-start pt-1">
                  {store.whatsapp && (
                    <a 
                      href={`https://wa.me/${store.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/15 text-[10px] sm:text-xs font-bold transition-colors"
                    >
                      <MessageCircle size={12} />
                      <span>واتساب</span>
                    </a>
                  )}
                  {store.telegram && (
                    <a 
                      href={`https://t.me/${store.telegram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/15 text-[10px] sm:text-xs font-bold transition-colors"
                    >
                      <Send size={12} />
                      <span>تليجرام</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Enter Store block */}
              <div className="pt-3 sm:pt-4 mt-3 sm:mt-4 border-t border-white/6 flex flex-col xs:flex-row items-center justify-between gap-2.5 text-center xs:text-right">
                <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold">
                  تاريخ الانضمام: {store.createdAt ? new Date(store.createdAt).toLocaleDateString('ar-IQ') : 'حديثاً'}
                </span>
                <button
                  onClick={() => handleEnterStore(store.id)}
                  className="w-full xs:w-auto flex items-center justify-center gap-1 px-3 py-1.5 sm:py-2 bg-gradient-to-l from-amber-500 to-yellow-500 hover:brightness-110 active:scale-[0.98] text-slate-950 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black transition-all cursor-pointer shadow-lg shadow-black/25"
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
};
