/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';

export const Combobox: React.FC = React.memo(() => {
  const { navigateTo, setActiveProductDetail, products } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Filter products based on search query
  const filteredProducts = useMemo(() => {
    if (query === '') return [];
    const q = query.toLowerCase();
    return products.filter((product) => {
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
      );
    }).slice(0, 6);
  }, [products, query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (product: Product) => {
    setQuery('');
    setIsOpen(false);
    // Navigate and show the details modal directly!
    navigateTo('category', product.category, product.subcategory || undefined);
    // Short timeout to guarantee page mount
    setTimeout(() => {
      setActiveProductDetail(product);
    }, 150);
  };

  return (
    <div id="buma-combobox" ref={wrapperRef} className="relative w-full max-w-md">
      <div className="relative">
        <input
          type="text"
          className="w-full bg-[#0a102e]/80 backdrop-blur-sm text-white pl-4 pr-10 py-2.5 rounded-full border border-white/10 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs outline-none transition-colors placeholder:text-slate-400 font-sans text-right"
          placeholder="ابحث عن شدات، بطاقات، تطبيقات، ترويج..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
          <Search size={16} />
        </div>
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && query !== '' && (
        <div className="absolute z-50 mt-2 w-full bg-[#0d143c]/95 backdrop-blur-sm border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-80 overflow-y-auto min-w-[280px] text-right">
          {filteredProducts.length === 0 ? (
            <div className="p-4 text-center text-slate-400 text-xs">
              لا توجد نتائج مطابقة لـ "{query}" 🤔
            </div>
          ) : (
            <div className="py-1">
              <div className="px-3.5 py-1.5 text-[10px] font-bold text-slate-400 bg-black/25 uppercase border-b border-white/5">
                حزم الألعاب والخدمات المقترحة
              </div>
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleSelect(product)}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-white/5 text-right transition-colors border-b border-white/5 last:border-none cursor-pointer"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="w-9 h-9 rounded-lg object-cover bg-slate-900 border border-white/5 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {product.name}
                    </p>
                    <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                      {product.description}
                    </p>
                  </div>
                  <div className="text-amber-400 font-black text-xs whitespace-nowrap pl-1 val-font font-sans">
                    {product.price.toLocaleString()} {product.currency}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
