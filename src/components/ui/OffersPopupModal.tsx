/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Flame, 
  Percent, 
  Sparkles, 
  ArrowLeft, 
  ShoppingBag, 
  Gift
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';

export const OffersPopupModal: React.FC = () => {
  const { products, notifications, navigateTo, setActiveProductDetail } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  // Auto show on app launch after a gentle delay (750ms)
  useEffect(() => {
    const hasSeen = sessionStorage.getItem('newphone_offers_popup_closed');
    if (!hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 750);
      return () => clearTimeout(timer);
    }
  }, []);

  // Listen for custom trigger to re-open anytime from anywhere in the app
  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-offers-popup', handleOpen);
    return () => window.removeEventListener('open-offers-popup', handleOpen);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem('newphone_offers_popup_closed', 'true');
  };

  // Find top discounted products
  const discountedProducts = useMemo(() => {
    return products.filter(p => p.hasDiscount === true || (p.originalPrice && p.originalPrice > p.price));
  }, [products]);

  // Featured top offer
  const featuredProduct = discountedProducts[0] || products[0];

  // Secondary highlights (next 2 discounted products)
  const secondaryOffers = discountedProducts.slice(1, 3);

  const handleGoToDiscounts = () => {
    handleClose();
    navigateTo('discounts');
  };

  const handleGoToProduct = (product: Product) => {
    handleClose();
    setActiveProductDetail(product);
  };

  const formatPrice = (val: number) => val.toLocaleString('en-US');

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm select-none text-right font-sans"
          dir="rtl"
        >
          {/* Backdrop Click Dismiss */}
          <div className="absolute inset-0" onClick={handleClose} />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative w-full max-w-sm sm:max-w-md bg-gradient-to-b from-[#220412]/95 via-[#15030d]/95 to-[#0b0106]/98 border border-rose-500/35 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-[0_10px_50px_rgba(225,29,72,0.35)] overflow-hidden space-y-3 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient background glow accents */}
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-600/25 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* TOP BAR: Tag & Close Button */}
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-black shadow-sm">
                  <Flame size={12} className="text-amber-400 animate-pulse" />
                  <span>عروض وخصومات حصرية 🔥</span>
                </span>
                <span className="text-[9px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  لفترة محدودة
                </span>
              </div>

              <button
                onClick={handleClose}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer border border-white/10 active:scale-95"
                aria-label="إغلاق الإشعار"
              >
                <X size={14} />
              </button>
            </div>

            {/* TITLE & DESCRIPTION */}
            <div className="space-y-0.5 relative z-10">
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-1.5">
                <span>أحدث تخفيضات نيو فون الكبرى</span>
                <span className="text-lg">🏷️</span>
              </h2>
              <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                مرحباً بك! استمتع بأقوى باقات التوفير وشحن الألعاب والخدمات بأسعار مخفضة حصرياً لزبائننا:
              </p>
            </div>

            {/* FEATURED PROMO CARD */}
            {featuredProduct && (
              <div 
                onClick={() => handleGoToProduct(featuredProduct)}
                className="p-2.5 sm:p-3 rounded-2xl bg-black/45 border border-rose-500/30 hover:border-amber-400/60 transition-all cursor-pointer group shadow-lg space-y-2 relative overflow-hidden"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-slate-900 relative">
                    <img 
                      src={featuredProduct.image} 
                      alt={featuredProduct.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-1 right-1 bg-rose-600 text-white text-[8px] font-black px-1 py-0.5 rounded shadow-md">
                      {featuredProduct.discountPercent ? `%${featuredProduct.discountPercent} خصم` : 'تخفيض 🔥'}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] text-amber-400 font-bold">العرض الأكثر طلباً 🌟</span>
                      {featuredProduct.discountBadge && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold truncate">
                          {featuredProduct.discountBadge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs sm:text-sm font-black text-white group-hover:text-amber-300 transition-colors line-clamp-1">
                      {featuredProduct.name}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 line-clamp-1">
                      {featuredProduct.description || 'شحن فوري ومباشر مع ضمان كامل'}
                    </p>

                    {/* Price details */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="text-sm font-black text-emerald-400 font-mono">
                        {formatPrice(featuredProduct.price)} {featuredProduct.currency}
                      </span>
                      {featuredProduct.originalPrice && featuredProduct.originalPrice > featuredProduct.price && (
                        <span className="text-[11px] text-slate-500 line-through font-mono">
                          {formatPrice(featuredProduct.originalPrice)} {featuredProduct.currency}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECONDARY OFFERS PREVIEW (if available) */}
            {secondaryOffers.length > 0 && (
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold block">
                  عروض وتخفيضات أخرى مميزة:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {secondaryOffers.map(offer => (
                    <div 
                      key={offer.id}
                      onClick={() => handleGoToProduct(offer)}
                      className="p-1.5 rounded-xl bg-black/35 border border-white/5 hover:border-rose-500/40 transition-all cursor-pointer flex items-center gap-1.5 group"
                    >
                      <img 
                        src={offer.image} 
                        alt={offer.name}
                        loading="lazy"
                        decoding="async"
                        className="w-8 h-8 rounded-lg object-cover border border-white/10 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[10px] font-black text-white group-hover:text-amber-300 truncate">
                          {offer.name}
                        </h4>
                        <div className="text-[9px] text-emerald-400 font-bold font-mono">
                          {formatPrice(offer.price)} {offer.currency}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="space-y-1.5 pt-0.5 relative z-10">
              <button
                onClick={handleGoToDiscounts}
                className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-l from-rose-600 via-rose-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-rose-950/60 cursor-pointer transition-all active:scale-98"
              >
                <Percent size={14} />
                <span>تصفح جميع الخصومات والعروض (خصومات 🏷️🔥)</span>
                <ArrowLeft size={14} />
              </button>

              <button
                onClick={handleClose}
                className="w-full py-1.5 text-center text-[11px] font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                تخطي ومتابعة التسوق ✕
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
