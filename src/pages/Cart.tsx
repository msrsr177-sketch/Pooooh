/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingBag, Trash2, ArrowLeft, Send, ShieldCheck, Mail, Phone, User, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Cart: React.FC = () => {
  const { cart, updateCartQuantity, removeFromCart, placeOrder, navigateTo } = useStore();
  
  // Checkout Info Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [showInvoiceAlert, setShowInvoiceAlert] = useState(false);
  const [deleteConfirmProductId, setDeleteConfirmProductId] = useState<string | null>(null);

  const productToDelete = React.useMemo(() => {
    return cart.find(item => item.product.id === deleteConfirmProductId)?.product;
  }, [cart, deleteConfirmProductId]);

  const confirmDelete = () => {
    if (deleteConfirmProductId) {
      removeFromCart(deleteConfirmProductId);
      setDeleteConfirmProductId(null);
    }
  };

  const totalPrice = React.useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg('يرجى كتابة اسمك الكامل ورقم الهاتف بشكل صحيح لتنفيذ طلبك وتلقي اتصالات التسليم!');
      return;
    }

    // Process checkout
    placeOrder(fullName, phone, email || undefined);
  };

  if (cart.length === 0) {
    return (
      <div id="newphone-empty-cart-view" className="py-10 text-center max-w-md mx-auto space-y-3 text-right">
        <div className="mx-auto w-13 h-13 bg-slate-550/10 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
          <ShoppingBag size={26} />
        </div>
        <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-base text-center">سلة نيو فون فارغة حالياً 📱</h3>
        <p className="text-xs text-slate-400 dark:text-slate-550 text-center leading-relaxed">
          تصفح الألعاب والعملات الرقمية الفخمة المتوفرة وضع باقاتك المفضلة لتتمكن من الشحن التلقائي الفوري.
        </p>
        <div className="flex justify-center pt-1">
          <button
            onClick={() => navigateTo('home')}
            className="h-8 sm:h-9 bg-amber-500 hover:bg-amber-600 font-extrabold text-xs px-4 rounded-xl text-white transition-all cursor-pointer shadow-md flex items-center"
          >
            تصفح الخدمات والألعاب بالرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="buma-cart-checkout-view" className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-5 text-right pb-6 sm:pb-10">
      
      {/* Title Header full */}
      <div className="lg:col-span-12 flex flex-row items-center justify-between gap-2 bg-slate-900/50 p-2 sm:p-4 rounded-xl sm:rounded-2xl border border-white/5 backdrop-blur-sm font-sans">
        <div className="text-right flex items-center gap-2 min-w-0">
          <ShoppingBag size={17} className="text-amber-500 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-amber-500 truncate">
              سلة تسوق الخدمات وضبط الفاتورة
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1">
              قم بمراجعة الباقات المختارة وأدخل تفاصيل الاتصال لتمرير الطلب أوتوماتيكياً.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigateTo('home')}
          className="h-8 sm:h-9 px-2.5 sm:px-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-white/5 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <span>الرجوع للرئيسية ⬅️</span>
        </button>
      </div>

      {/* RIGHT SIDE: Cart items review list (8/12) */}
      <div className="lg:col-span-7 space-y-2 sm:space-y-3">
        {cart.map((item) => {
          const productTotal = item.product.price * item.quantity;
          return (
            <div
              key={item.product.id}
              className="p-2 sm:p-3.5 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-3xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3"
            >
              <div className="flex items-center gap-2.5">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 object-cover rounded-xl shrink-0"
                  referrerPolicy="no-referrer"
                />
                
                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-slate-800 dark:text-slate-150 text-xs">
                    {item.product.name}
                  </h4>
                  <div className="text-amber-600 dark:text-amber-500 text-[11px] font-bold leading-none">
                    {item.product.price.toLocaleString()} د.ع / للباقة
                  </div>

                  {/* Rendering the entered requirements detailed fields */}
                  {item.customFields && Object.keys(item.customFields).length > 0 && (
                    <div className="mt-2 p-2 bg-[#1c040d]/80 rounded-xl border border-rose-500/20 text-[10px] space-y-1 text-right" dir="rtl">
                      {Object.entries(item.customFields).map(([key, val]) => {
                        const labels: Record<string, string> = {
                          customer_full_name: 'الاسم الكامل',
                          customer_phone: 'رقم الهاتف',
                          birth_date: 'المواليد كاملة',
                          card_image: 'صورة الكارت',
                          player_id: 'معرف اللاعب',
                          player_name: 'اسم اللاعب',
                          account_email: 'البريد الإلكتروني',
                          phone_number: 'رقم الهاتف'
                        };
                        const labelText = labels[key] || key;

                        if (key === 'card_image' && val) {
                          return (
                            <div key={key} className="flex items-center gap-2 pt-0.5">
                              <span className="font-bold text-amber-400">{labelText}:</span>
                              <img src={val} alt="كارت" loading="lazy" decoding="async" className="w-8 h-8 rounded object-cover border border-white/10" />
                              <span className="text-[9px] text-emerald-400 font-bold">تم إرفاق الصورة ✓</span>
                            </div>
                          );
                        }

                        return (
                          <div key={key} className="flex items-center gap-1.5">
                            <span className="font-bold text-amber-400">{labelText}:</span>
                            <span className="text-white font-mono font-medium">{val}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>
              </div>

              {/* Quantity selectors and delete actions */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-none border-slate-50">
                <div className="flex items-center border border-slate-200 dark:border-slate-705 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                    className="px-2 py-0.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-2.5 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-150 w-7 text-center select-none">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                    className="px-2 py-0.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-black text-slate-800 dark:text-slate-150">
                    {productTotal.toLocaleString()} د.ع
                  </span>
                  
                  <button
                    onClick={() => setDeleteConfirmProductId(item.product.id)}
                    className="p-1.5 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors cursor-pointer"
                    title="حذف من السلة"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

            </div>
          );
        })}

        <div className="flex justify-between items-center p-2 sm:p-3.5 bg-slate-50 dark:bg-slate-800/20 rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">إجمالي كميات سلة نيو فون:</span>
          <span className="text-sm sm:text-base font-black text-amber-600 dark:text-amber-500">
            {totalPrice.toLocaleString()} د.ع
          </span>
        </div>
      </div>

      {/* LEFT SIDE: Contact billing form (4/12 or 5/12 grid) */}
      <div className="lg:col-span-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl sm:rounded-3xl p-2 sm:p-5 shadow-md space-y-2.5 sm:space-y-3.5">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-150 dark:border-slate-800">
            <CheckCircle2 size={15} className="text-teal-500" />
            <h3 className="font-extrabold text-xs text-slate-800 dark:text-slate-150">بيانات استلام الفاتورة</h3>
          </div>

          <form onSubmit={handleSubmitCheckout} className="space-y-2 sm:space-y-3">
            
            {/* Full Name */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-350">
                الاسم الكامل الثلاثي <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="أدخل اسمك الفعلي هنا..."
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 outline-none text-xs focus:border-amber-500"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 pointer-events-none">
                  <User size={14} />
                </div>
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-350">
                رقم هاتف عراقي فعال للتوصيل <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="أدخل رقم آسيا أو زين كولد..."
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 outline-none text-xs focus:border-amber-500"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 pointer-events-none">
                  <Phone size={14} />
                </div>
              </div>
            </div>

            {/* Email (Optional) */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-350">
                البريد الإلكتروني (اختياري)
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 outline-none text-xs focus:border-amber-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 pointer-events-none">
                  <Mail size={14} />
                </div>
              </div>
            </div>

            {/* Error alerts */}
            {errorMsg && (
              <span className="text-rose-500 text-[10px] block font-bold leading-normal">
                {errorMsg}
              </span>
            )}

            {/* Note about local Iraqi payment */}
            <div className="p-3 bg-amber-500/5 rounded-xl border-r-2 border-amber-500 text-[10px] text-slate-500 dark:text-slate-400 space-y-1 leading-normal">
              <p className="font-bold text-amber-700 dark:text-amber-400">ملاحظة دعم نيو فون:</p>
              <p>شحن الرصيد والعرائض يتطلب تحويل القيمة عبر محفظة زين كاش أو آسيا حوالة ثم تأكيد الفاتورة بالتسليم الفوري.</p>
            </div>

            {/* Submit btn */}
            <button
              type="submit"
              className="w-full h-8 sm:h-10 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs transition-all shadow-md shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send size={13} />
              <span>إتمام الطلب وتوليد الفاتورة ✨</span>
            </button>

          </form>
        </div>
      </div>

      {/* CONFIRM DELETE MODAL */}
      {deleteConfirmProductId && productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 animate-fade-in">
          {/* Backdrop blur element */}
          <div 
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setDeleteConfirmProductId(null)}
          />
          
          {/* Main Modal Box card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-5 max-w-sm w-full shadow-2xl relative z-10 text-right space-y-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 justify-end text-rose-500">
              <span className="text-xs bg-rose-500/10 px-2.5 py-1 rounded-xl border border-rose-500/20 font-extrabold flex items-center gap-1.5">
                تأكيد حذف المنتج ⚠️
              </span>
            </div>
            
            <h3 className="text-sm font-black text-slate-850 dark:text-slate-100 leading-snug">
              هل متأكد من حذف الباقة مـن السلة؟
            </h3>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              إنك تقوم بطلب إزالة باقة <span className="font-extrabold text-amber-500">"{productToDelete.name}"</span> من سلة تعبئة نيو فون الحالية بشكل نهائي.
            </p>
            
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-[11px] rounded-xl transition-all cursor-pointer shadow-sm shadow-rose-500/20 text-center"
              >
                نعم، احذف الباقة 🗑️
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmProductId(null)}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-350 font-bold text-[11px] rounded-xl transition-all cursor-pointer text-center"
              >
                تراجع، إبقاء في السلة
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
