/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Percent, 
  Tag, 
  Flame, 
  Sparkles, 
  Search, 
  SlidersHorizontal, 
  ShoppingBag, 
  ArrowLeft, 
  Wrench, 
  Cpu, 
  Coins, 
  Gamepad2, 
  Smartphone, 
  Share2, 
  Check, 
  ShieldCheck, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { Dialog } from '../components/ui/Dialog';

export const Discounts: React.FC = () => {
  const { products, setActiveProductDetail, activeProductDetail, navigateTo, categoriesOrder } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'discountDesc' | 'priceAsc' | 'priceDesc' | 'default'>('discountDesc');

  // Filter products that have an active discount:
  // Either hasDiscount is true, or (originalPrice > price)
  const allDiscountedProducts = useMemo(() => {
    return products.filter(p => {
      const isDiscounted = p.hasDiscount === true || (p.originalPrice && p.originalPrice > p.price);
      return isDiscounted;
    });
  }, [products]);

  // Filter and sort for the active view
  const filteredProducts = useMemo(() => {
    let list = allDiscountedProducts.filter(p => {
      // Category filter
      if (selectedCategoryFilter !== 'all' && p.category !== selectedCategoryFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = p.name.toLowerCase().includes(query);
        const matchDesc = p.description?.toLowerCase().includes(query);
        const matchSub = p.subcategory?.toLowerCase().includes(query);
        const matchBadge = p.discountBadge?.toLowerCase().includes(query);
        if (!matchName && !matchDesc && !matchSub && !matchBadge) {
          return false;
        }
      }
      return true;
    });

    // Sort items
    if (sortBy === 'discountDesc') {
      list = [...list].sort((a, b) => {
        const pctA = a.discountPercent || (a.originalPrice ? Math.round(((a.originalPrice - a.price) / a.originalPrice) * 100) : 0);
        const pctB = b.discountPercent || (b.originalPrice ? Math.round(((b.originalPrice - b.price) / b.originalPrice) * 100) : 0);
        return pctB - pctA;
      });
    } else if (sortBy === 'priceAsc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  }, [allDiscountedProducts, selectedCategoryFilter, searchQuery, sortBy]);

  // Compute stats
  const maxDiscountPct = useMemo(() => {
    if (allDiscountedProducts.length === 0) return 0;
    return Math.max(...allDiscountedProducts.map(p => {
      if (p.discountPercent) return p.discountPercent;
      if (p.originalPrice && p.originalPrice > p.price) {
        return Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
      }
      return 0;
    }));
  }, [allDiscountedProducts]);

  const getCategoryLabel = (catId: string) => {
    const found = categoriesOrder.find(c => c.id === catId);
    if (found) return found.label;
    switch (catId) {
      case 'phone_maintenance': return 'صيانة الهواتف';
      case 'phone_software': return 'برمجة وسوفتوير';
      case 'currency': return 'العملات الرقمية';
      case 'mobile_games': return 'ألعاب الموبايل';
      case 'console_games': return 'ألعاب الكونسول';
      case 'applications': return 'تطبيقات واشتراكات';
      case 'social_media': return 'سوشيال ميديا';
      default: return catId;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16" dir="rtl">
      
      {/* SIMPLE & CLEAN HEADER */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#1a040d]/90 p-4 sm:p-5 rounded-2xl border border-rose-500/30 backdrop-blur-md shadow-xl">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="p-2.5 w-11 h-11 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center shrink-0 shadow-lg shadow-rose-950/50">
            <Percent size={22} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-xl font-black text-white">قسم الخصومات 🏷️</h1>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-black">
                {allDiscountedProducts.length} منتج مخفض
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              جميع المنتجات والخدمات المخفضة بأسعار حصرية
            </p>
          </div>
        </div>

        <button
          onClick={() => navigateTo('home')}
          className="w-full sm:w-auto px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
        >
          <span>الرجوع للرئيسية</span>
          <ArrowLeft size={14} />
        </button>
      </div>

      {/* CATEGORY FILTER PILLS */}
      {categoriesOrder.length > 0 && allDiscountedProducts.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          <button
            onClick={() => setSelectedCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer border ${
              selectedCategoryFilter === 'all'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-600/30'
                : 'bg-black/40 text-slate-300 border-white/10 hover:bg-white/5'
            }`}
          >
            الكل ({allDiscountedProducts.length})
          </button>

          {categoriesOrder.map(cat => {
            const count = allDiscountedProducts.filter(p => p.category === cat.id).length;
            if (count === 0) return null;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer border ${
                  selectedCategoryFilter === cat.id
                    ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-600/30'
                    : 'bg-black/40 text-slate-300 border-white/10 hover:bg-white/5'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* PRODUCTS GRID - 3 PRODUCTS PER ROW AS REQUESTED */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-[#18030b]/60 border border-rose-900/30 rounded-3xl space-y-4">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-4xl animate-pulse">
            🏷️
          </div>
          <h3 className="text-lg font-black text-white">لا توجد عروض خصومات تطابق بحثك حالياً</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {searchQuery || selectedCategoryFilter !== 'all'
              ? 'جرّب تغيير كلمات البحث أو اختيار تصنيف آخر لعرض بقية المنتجات المخفضة.'
              : 'لم تتم إضافة منتجات مخفضة بعد. يمكنك إضافتها من خلال لوحة الإدارة في تبويب خصومات.'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            {(searchQuery || selectedCategoryFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategoryFilter('all');
                }}
                className="px-4 py-2 bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-bold hover:bg-rose-500 hover:text-white transition-all"
              >
                عرض كل الخصومات
              </button>
            )}
            <button
              onClick={() => navigateTo('home')}
              className="px-4 py-2 bg-white/5 border border-white/10 text-slate-300 rounded-xl text-xs font-bold hover:bg-white/10 hover:text-white transition-all"
            >
              العودة للرئيسية
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-5">
          {filteredProducts.map((product) => {
            const origPrice = product.originalPrice && product.originalPrice > product.price 
              ? product.originalPrice 
              : Math.round(product.price * 1.25);
            const discountPct = product.discountPercent || Math.round(((origPrice - product.price) / origPrice) * 100);
            const savingAmount = origPrice - product.price;

            return (
              <div
                key={product.id}
                onClick={() => setActiveProductDetail(product)}
                className="group relative flex flex-col bg-[#1f030c]/85 hover:bg-[#280410] border border-rose-900/30 hover:border-rose-500/50 rounded-2xl sm:rounded-3xl p-2 sm:p-3.5 shadow-xl transition-all duration-300 hover:shadow-2xl hover:shadow-rose-950/50 hover:-translate-y-1 overflow-hidden cursor-pointer"
              >
                {/* Glowing top accent border */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500 opacity-70 group-hover:opacity-100 transition-opacity"></div>

                {/* Product Image Box */}
                <div className="relative aspect-square w-full rounded-xl sm:rounded-2xl overflow-hidden bg-black/40 border border-white/5 mb-2 sm:mb-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />

                  {/* Top-Right: Discount Badge */}
                  <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 flex flex-col gap-1 items-end">
                    <div className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white text-[8px] sm:text-[11px] font-black shadow-lg shadow-rose-950/70 flex items-center gap-0.5 sm:gap-1 border border-rose-400/30">
                      <Flame size={10} className="text-amber-300 fill-amber-300 shrink-0" />
                      <span>{product.discountBadge || `خصم ${discountPct}%`}</span>
                    </div>
                  </div>

                  {/* Top-Left: Amount Saved Badge */}
                  {savingAmount > 0 && (
                    <div className="hidden sm:block absolute top-2 left-2 z-10">
                      <div className="px-2 py-0.5 rounded-lg bg-emerald-500/90 text-slate-950 text-[9px] font-black shadow-md flex items-center gap-1">
                        <span>وفرت {savingAmount.toLocaleString()} {product.currency}</span>
                      </div>
                    </div>
                  )}

                  {/* Category Pill on bottom */}
                  <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 z-10">
                    <span className="px-1.5 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-slate-300 text-[8px] sm:text-[10px] font-bold border border-white/10">
                      {getCategoryLabel(product.category)}
                    </span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="flex-1 flex flex-col justify-between space-y-2 sm:space-y-2.5">
                  <div>
                    <h3 className="font-black text-white text-[11px] sm:text-sm leading-snug group-hover:text-rose-300 transition-colors line-clamp-1">
                      {product.name}
                    </h3>

                    {product.description && (
                      <p className="hidden md:line-clamp-1 text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                        {product.description}
                      </p>
                    )}
                  </div>

                  {/* Pricing Details */}
                  <div className="bg-black/35 rounded-xl sm:rounded-2xl p-2 sm:p-2.5 border border-rose-900/30 space-y-1">
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-slate-400">
                      <span>قبل:</span>
                      <span className="line-through decoration-rose-500/80 decoration-1 sm:decoration-2 font-bold text-slate-400">
                        {origPrice.toLocaleString()} {product.currency}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between pt-0.5 border-t border-white/5">
                      <span className="text-[9px] sm:text-[10px] font-black text-rose-400">الآن:</span>
                      <div className="flex items-baseline gap-0.5 sm:gap-1">
                        <span className="text-xs sm:text-base font-black text-white group-hover:text-rose-400 transition-colors">
                          {product.price.toLocaleString()}
                        </span>
                        <span className="text-[8px] sm:text-[10px] font-black text-rose-400">{product.currency}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action CTA Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProductDetail(product);
                    }}
                    className="w-full py-1.5 sm:py-2.5 px-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-[10px] sm:text-xs font-black shadow-md shadow-rose-900/40 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag size={12} className="shrink-0" />
                    <span>طلب العرض 🛒</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Detail Dialog modal */}
      {activeProductDetail && (
        <Dialog
          product={activeProductDetail}
          onClose={() => setActiveProductDetail(null)}
        />
      )}

    </div>
  );
};
