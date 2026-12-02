/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Send, ShieldCheck, Check, Info, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';

interface DialogProps {
  product: Product;
  onClose: () => void;
}

export const Dialog: React.FC<DialogProps> = ({ product, onClose }) => {
  const { addToCart, navigateTo } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [customFields, setCustomFields] = useState<Record<string, string>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Focus on modal on mount, handle closing on ESC, and disable background scrolling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    
    // Store original style and then disable overflow scroll
    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalStyle;
    };
  }, [onClose]);

  const getFieldLabel = (field: string) => {
    switch (field.toLowerCase()) {
      case 'player_id':
        return 'معرف اللاعب الشحن الفوري (Player ID) 🆔';
      case 'player_name':
        return 'اسم اللاعب / اسم مستعار باللعبة (Character Name) 👤';
      case 'account_email':
        return 'البريد الإلكتروني للعبة الخاص بك ✉️';
      case 'phone_number':
        return 'رقم الهاتف للتواصل أو الواتساب الفوري 📱';
      case 'tiktok_username':
        return 'اسم مستخدم حساب تيك توك (TikTok Username) 👤';
      case 'customer_full_name':
        return 'الاسم الكامل للزبون (المطلوب لإنشاء الحساب) 👤';
      case 'customer_phone':
        return 'رقم الهاتف للتفعيل والتواصل (واتساب) 📱';
      case 'birth_date':
        return 'المواليد كاملة (اليوم / الشهر / السنة) 📅';
      case 'card_image':
        return 'صورة الكارت أو الهوية (اختياري) 🖼️';
      default:
        return field.replace('_', ' ');
    }
  };

  const getFieldPlaceholder = (field: string) => {
    switch (field.toLowerCase()) {
      case 'player_id':
        return 'مثال: 5839210048 - أدخله بدقة متناهية للشحن التلقائي';
      case 'player_name':
        return 'مثال: NewPhone_VIP - تأكيد للشخص المستهدف باللعبة';
      case 'account_email':
        return 'أدخل البريد الإلكتروني الخاص بحساب اللعبة';
      case 'phone_number':
        return 'مثال: 0770XXXXXXX متبعاً بصفر جهة الاتصال للتحقق';
      case 'tiktok_username':
        return 'مثال: @username - أدخله بدقة وبدون مسافات';
      case 'customer_full_name':
        return 'اكتب اسمك الثلاثي لإنشاء الحساب باسمك الرسمي المعتمد';
      case 'customer_phone':
        return 'مثال: 0770XXXXXXX للتواصل وإرسال معلومات الحساب والتحقق';
      case 'birth_date':
        return 'مثال: 15 / 08 / 1998 (مهمة جداً لتعيين الأسئلة السرية وحماية الحساب)';
      default:
        return `يرجى كتابة ${field.replace('_', ' ')} بدقة`;
    }
  };

  const handleAddToCart = () => {
    // Validate required fields (card_image is optional)
    if (product.requiresFields && product.requiresFields.length > 0) {
      for (const field of product.requiresFields) {
        if (field.toLowerCase() === 'card_image') continue; // Optional field
        if (!customFields[field] || !customFields[field].trim()) {
          setValidationError(`⚠️ يرجى تعبئة حقل: [${getFieldLabel(field)}] لمتابعة الطلب بنجاح.`);
          return;
        }
        if (field.toLowerCase() === 'player_id' && customFields[field].trim().length < 4) {
          setValidationError('⚠️ معرف اللاعب (Player ID) قصير جداً وغير دقيق. يرجى مراجعته.');
          return;
        }
      }
    }

    setValidationError(null);
    
    // Add to store context cart state
    addToCart(product, quantity, customFields);
    
    // Soft auditory tick feedback using synthesiser sine wave
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.08); // A5
      
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, audioCtx.currentTime + 0.2);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch {}

    // Subtle vibration haptic for feedback on support mobiles
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }

    setAddedSuccess(true);
    setTimeout(() => {
      onClose();
      navigateTo('cart');
    }, 1200);
  };

  return (
    <div id="buma-dialog-root" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Dark overlay backdrop */}
      <div
        className="fixed inset-0 bg-slate-990/65 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Main dialog card body */}
      <div 
        id="buma-dialog-card"
        className="relative bg-[#0b102b]/95 w-full max-w-sm sm:max-w-md rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl flex flex-col max-h-[88vh] overflow-y-auto animate-zoom-in text-right text-white"
        dir="rtl"
      >
        {/* Header toolbar */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-white/10 sticky top-0 bg-[#0b102b] z-10">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-extrabold text-sm sm:text-base">📱 تفاصيل وتعبئة باقة الشحن</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        {/* Product Showcase section */}
        <div className="p-4 sm:p-5 space-y-4 flex-1">
          <div className="flex flex-col items-center gap-2.5 p-3 sm:p-3.5 bg-white/5 rounded-2xl border border-white/5">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="w-18 h-18 sm:w-20 sm:h-20 object-cover rounded-xl shadow-lg border border-white/10"
              referrerPolicy="no-referrer"
            />
            <div className="text-center space-y-1 w-full">
              <span className="inline-block text-[9px] sm:text-[10px] bg-amber-400/10 text-amber-500 px-2 py-0.5 rounded font-black">
                {product.subcategory ? `قسم ${product.subcategory.toUpperCase().replace('_', ' ')}` : 'خدمة معتمدة للشحن الفوري'}
              </span>
              <h4 className="font-extrabold text-white text-sm sm:text-base leading-snug">
                {product.name}
              </h4>
              <div className="flex items-center justify-center gap-2 pt-0.5 flex-wrap">
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-slate-400 line-through text-xs font-bold">
                    {product.originalPrice.toLocaleString()} {product.currency}
                  </span>
                )}
                <span className="text-rose-400 font-black text-base sm:text-lg">
                  {product.price.toLocaleString()} {product.currency}
                </span>
                {(product.discountBadge || product.discountPercent) && (
                  <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse">
                    {product.discountBadge || `خصم ${product.discountPercent}% 🔥`}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-black text-slate-400 block">شرح وتفاصيل الباقة:</span>
            <p className="text-xs text-slate-300 leading-relaxed bg-[#05081b] p-3 rounded-xl border-r-4 border-amber-500 max-h-[120px] overflow-y-auto font-medium">
              {product.description || "وصف باقة نيو فون: شحن تلقائي مباشر فوري للاعبي الشرق الأوسط بدقة فائقة وآمان تام."}
            </p>
          </div>

          {/* Custom Fields Requirements Inputs dynamic form */}
          {product.requiresFields && product.requiresFields.length > 0 && (
            <div className="space-y-3.5 pt-2">
              <span className="text-[11px] font-bold text-amber-500 block">المعطيات المطلوبة لإتمام الشحن الفوري 🛠️:</span>
              <div className="space-y-3">
                {product.requiresFields.map((field) => {
                  if (field.toLowerCase() === 'card_image') {
                    return (
                      <div key={field} className="space-y-1.5 p-3 rounded-xl bg-slate-900/60 border border-white/10">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-bold text-slate-300 block">
                            صورة الكارت أو الهوية 🖼️
                          </label>
                          <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">اختياري</span>
                        </div>
                        <p className="text-[10px] text-slate-400">يمكنك اختيار ورفع صورة كارت الآيكلود أو الهوية لتسهيل التوثيق السريع</p>
                        
                        {customFields['card_image'] ? (
                          <div className="flex items-center justify-between p-2 rounded-lg bg-black/40 border border-emerald-500/30">
                            <div className="flex items-center gap-2">
                              <img src={customFields['card_image']} alt="كارت" loading="lazy" decoding="async" className="w-10 h-10 object-cover rounded-md border border-white/10" />
                              <span className="text-[10px] text-emerald-400 font-bold">تم اختيار صورة الكارت بنجاح ✓</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setCustomFields({ ...customFields, card_image: '' })}
                              className="text-[10px] text-rose-400 hover:text-rose-300 font-bold px-2 py-1 rounded bg-rose-500/10 cursor-pointer"
                            >
                              إلغاء ✕
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-rose-500/30 hover:border-amber-400 bg-black/30 hover:bg-black/50 cursor-pointer transition-all text-xs font-bold text-slate-300 hover:text-white">
                            <Upload size={14} className="text-amber-400" />
                            <span>اضغط لاختيار صورة الكارت من جهازك 📷</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    if (typeof reader.result === 'string') {
                                      setCustomFields({ ...customFields, card_image: reader.result });
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div key={field} className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-300 block">
                        {getFieldLabel(field)}: <span className="text-rose-500 font-black">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder={getFieldPlaceholder(field)}
                        value={customFields[field] || ''}
                        onChange={(e) => {
                          setValidationError(null);
                          setCustomFields({ ...customFields, [field]: e.target.value });
                        }}
                        className="w-full bg-[#030617] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-500 transition-colors font-mono font-bold"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity selector row */}
          <div className="flex items-center justify-between bg-black/20 p-2.5 rounded-xl border border-white/5 mt-3">
            <span className="text-[11px] font-bold text-slate-400">حدد الكمية المطلوبة بالطلب:</span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 font-black text-xs text-slate-200 transition-colors cursor-pointer"
              >
                -
              </button>
              <span className="text-xs sm:text-sm font-sans font-black text-white w-4 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-705 font-black text-xs text-slate-200 transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Validation Alert Message block */}
          {validationError && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[10px] text-rose-455 font-extrabold flex items-center gap-2 animate-pulse mt-3">
              <Info size={14} className="shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Action Button Footer area */}
        <div className="p-3.5 sm:p-4 border-t border-white/15 bg-black/35 rounded-b-2xl sm:rounded-b-3xl flex flex-col gap-1.5">
          {addedSuccess ? (
            <div className="w-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-black text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 animate-bounce">
              <Check size={15} />
              <span>تمت إضافة الباقة للسلة بأمان! جاري نقلك... 🎉</span>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black text-xs py-2.5 sm:py-3 rounded-xl transition-colors cursor-pointer shadow-lg active:scale-[0.98]"
              >
                <ShoppingBag size={14} />
                <span>أضف إلى سلة المشتريات 🛒 ({ (product.price * quantity).toLocaleString() } د.ع)</span>
              </button>
              
              <button
                type="button"
                onClick={onClose}
                className="w-full text-slate-400 hover:text-white transition-colors text-center text-[11px] font-bold py-1 px-2 cursor-pointer"
              >
                الرجوع للفرع
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
