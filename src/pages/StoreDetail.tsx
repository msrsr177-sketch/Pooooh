/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  Search, 
  MessageCircle, 
  Send,
  Sparkles,
  ShoppingBag,
  Flame,
  CheckCircle2,
  Info
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';

export const StoreDetail: React.FC = React.memo(() => {
  const { 
    products, 
    investorStores, 
    selectedStoreId, 
    setSelectedStoreId, 
    navigateTo, 
    setActiveProductDetail 
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');

  // 1. Locate current store profile
  const currentStore = investorStores.find(store => store.id === selectedStoreId);

  // 2. Fetch products belonging to this specific store
  const storeProducts = React.useMemo(() => {
    return products.filter(p => p.storeId === selectedStoreId);
  }, [products, selectedStoreId]);

  // 3. Filter products by search query
  const filteredProducts = React.useMemo(() => {
    return storeProducts.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [storeProducts, searchQuery]);

  if (!currentStore) {
    return (
      <div className="space-y-6 text-center py-12 font-sans" dir="rtl">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 text-red-400 mb-4">
          <Info size={30} />
        </div>
        <h3 className="text-lg font-black text-white">المتجر غير موجود! 🏪</h3>
        <p className="text-xs text-slate-400">عذراً، لم نتمكن من العثور على هذا المتجر في المنصة.</p>
        <button
          onClick={() => navigateTo('stores')}
          className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 font-bold rounded-xl text-xs border border-white/10 cursor-pointer"
        >
          العودة لقائمة المتاجر
        </button>
      </div>
    );
  }

  return (
    <div id="investor-store-detail-page" className="space-y-2 sm:space-y-4 text-right font-sans animate-fade-in pb-6" dir="rtl">
      
      {/* Dynamic Profile Header Slider */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-3xl border border-white/8 bg-gradient-to-l from-[#170e3a]/75 via-[#0d0724]/90 to-[#04010e]/75 p-2 sm:p-5 shadow-2xl">
        <div className="absolute top-0 left-0 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-36 h-36 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-2.5 sm:gap-4 relative z-10">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3.5 text-center sm:text-right">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-amber-500 bg-slate-900 shadow-xl flex-shrink-0">
              <img 
                src={currentStore.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200&auto=format&fit=crop'} 
                alt={currentStore.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-0.5 sm:space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                <h2 className="text-sm sm:text-xl font-black text-white">{currentStore.name}</h2>
                <CheckCircle2 size={14} className="text-sky-400 shrink-0" />
              </div>
              <p className="text-[11px] sm:text-xs text-amber-500/90 font-bold">
                <span>المالك المعتمد:</span>
                <span className="text-slate-300 font-medium mr-1">{currentStore.ownerName}</span>
              </p>
              <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed max-w-xl">
                {currentStore.description}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0 self-stretch md:self-auto">
            <button
              onClick={() => {
                setSelectedStoreId(null);
                navigateTo('stores');
              }}
              className="h-8 sm:h-9 flex items-center justify-center gap-1.5 px-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/15 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <ArrowRight size={13} />
              <span>العودة لكافة المتاجر</span>
            </button>
            
            <div className="flex gap-1.5">
              {currentStore.whatsapp && (
                <a 
                  href={`https://wa.me/${currentStore.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 h-8 flex items-center justify-center gap-1 bg-green-500 text-slate-950 px-2.5 rounded-xl text-xs font-black hover:brightness-110 transition-all shadow-md"
                >
                  <MessageCircle size={13} />
                  <span>راسلنا واتساب</span>
                </a>
              )}
              {currentStore.telegram && (
                <a 
                  href={`https://t.me/${currentStore.telegram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 h-8 flex items-center justify-center gap-1 bg-sky-500 text-slate-950 px-2.5 rounded-xl text-xs font-black hover:brightness-110 transition-all shadow-md"
                >
                  <Send size={13} />
                  <span>تليجرام</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Product Filter Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-black text-slate-200 border-r-4 border-amber-500 pr-2">
            منتجات وخدمات المتجر 🛒
          </h3>
          <p className="text-slate-500 text-[11px] sm:text-xs mt-0.5">تصفح باقات هذا المستثمر بأسعارها الخاصة والحصرية.</p>
        </div>

        {/* Dynamic Search Box */}
        <div className="relative max-w-xs self-stretch sm:self-auto">
          <input
            type="text"
            placeholder="البحث في منتجات المتجر..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-8 sm:h-9 pl-3 pr-8 bg-[#070b22]/50 border border-white/8 text-white placeholder-slate-500 text-xs rounded-xl focus:border-amber-500 focus:outline-none transition-all"
          />
          <Search className="w-3.5 h-3.5 text-slate-500 absolute top-2 sm:top-2.5 right-2.5 pointer-events-none" />
        </div>
      </div>

      {/* Catalog Render Grid */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-6 sm:p-10 rounded-2xl border border-white/6 bg-white/2 backdrop-blur text-center space-y-2.5">
          <ShoppingBag className="w-10 h-10 text-slate-700 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-400">يتوفر المنتج قريباً 🏪</h3>
          <p className="text-xs text-slate-500 max-w-sm">
            يقوم مالك المتجر بتحديث وتنسيق العروض والخدمات المتاحة حالياً. تفضل بزيارتنا لاحقاً أو تواصل مع الدعم الفني الخاص بالمتجر للاستفسار!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 cv-auto">
          {filteredProducts.map((p) => {
            const isGlass = p.displayStyle === 'glass';
            const isNeon = p.displayStyle === 'neon_vip';

            return (
              <motion.div
                key={p.id}
                whileHover={{ y: -4, scale: 1.01 }}
                onClick={() => setActiveProductDetail(p)}
                className={`group cursor-pointer relative overflow-hidden rounded-xl sm:rounded-2xl flex flex-col justify-between transition-[transform,border-color,background-color] duration-200 min-h-[185px] sm:min-h-[235px] border ${
                  isGlass 
                    ? 'border-white/10 bg-[#0d1435]/80 shadow-lg hover:border-sky-400/30' 
                    : isNeon
                    ? 'border-amber-500/30 bg-gradient-to-br from-[#12072e]/75 to-[#05020c]/95 hover:border-amber-400/60 shadow-xl'
                    : 'border-white/6 bg-[#080d26]/60 hover:border-amber-500/30'
                }`}
              >
                {/* Hot Tag badge */}
                {p.isHot && (
                  <div className="absolute top-2 right-2 z-10 flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/20 text-[9px] font-black text-rose-400 animate-bounce">
                    <Flame size={9} />
                    <span>حار</span>
                  </div>
                )}

                {/* Sales customized icon badge */}
                {p.salesIcon && (
                  <div className="absolute top-2 left-2 z-10 text-xs bg-black/60 px-1.5 py-0.5 rounded-lg border border-white/10">
                    <span className="text-[11px]">{p.salesIcon}</span>
                  </div>
                )}

                {/* Image Block */}
                <div className="relative aspect-[4/3] w-full bg-slate-950/40 border-b border-white/5 overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent pointer-events-none" />
                </div>

                {/* Details Meta Block */}
                <div className="p-2 sm:p-3 flex-1 flex flex-col justify-between space-y-1.5">
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-white group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                      {p.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed font-medium">
                      {p.description}
                    </p>
                  </div>

                  {/* Pricing and Action row */}
                  <div className="pt-1.5 border-t border-white/4 flex items-center justify-between gap-1">
                    <div className="text-right">
                      <span className="text-[9px] text-slate-500 block font-bold">السعر المقابل</span>
                      <span className="text-xs sm:text-sm font-extrabold text-amber-500">
                        {p.price.toLocaleString('ar-IQ')} {p.currency || 'د.ع'}
                      </span>
                    </div>

                    <div className="px-2 py-1 rounded-lg bg-amber-500/10 group-hover:bg-amber-500 text-amber-400 group-hover:text-slate-950 border border-amber-500/15 transition-all text-[10px] font-black shrink-0">
                      <span>اطلب الآن</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

    </div>
  );
});
