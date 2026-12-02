/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  Camera,
  Trash2,
  Mail,
  Calendar,
  Shield,
  Clock,
  Tag,
  MessageSquare,
  Copy,
  Check,
  CheckCheck,
  ArrowLeft,
  Edit3,
  AlertCircle,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useAuth, isAdminIdentifier } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { PersonalOffer, PrivateMessage } from '../types';

type ProfileTab = 'info' | 'offers' | 'messages';

async function compressImageToDataUrl(file: File, maxDim = 256, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      reject(new Error('يرجى اختيار صورة بصيغة JPG أو PNG أو WebP فقط.'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('حجم الصورة الأصلي كبير جداً (الحد الأقصى 8 ميجابايت).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ملف الصورة تالف أو غير صالح.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر معالجة الصورة في المتصفح.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 340000) {
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function formatArabicDate(iso?: string | Date | null): string {
  if (!iso) return 'غير محدد';
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (isNaN(d.getTime())) return 'غير محدد';
  try {
    return d.toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return d.toISOString().split('T')[0];
  }
}

export const Profile: React.FC = () => {
  const {
    currentUser,
    userProfile,
    personalOffers,
    privateMessages,
    updateProfilePhoto,
    updateProfileName,
    getNameChangeCooldown,
    markPersonalOfferRead,
    markPrivateMessageRead,
    markAllPrivateMessagesRead,
    signOut,
  } = useAuth();
  const { orders, navigateTo } = useStore();

  const [activeTab, setActiveTab] = useState<ProfileTab>('info');
  const [nameInput, setNameInput] = useState<string>('');
  const [photoBusy, setPhotoBusy] = useState<boolean>(false);
  const [nameBusy, setNameBusy] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedOfferId, setCopiedOfferId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayName =
    userProfile?.username ||
    userProfile?.displayName ||
    currentUser?.displayName ||
    'مستخدم نيو فون';

  const cleanIdentifier = currentUser?.isAnonymous
    ? 'حساب ضيف مؤقت'
    : currentUser?.email?.endsWith('@newphone.com')
    ? currentUser.email.replace('@newphone.com', '')
    : currentUser?.email || 'غير متوفر';

  const isAdmin = isAdminIdentifier(currentUser?.email);
  const photoSrc = userProfile?.photoURL || currentUser?.photoURL || '';
  const cooldown = getNameChangeCooldown();

  const unreadOffersCount = personalOffers.filter((o) => !o.isRead).length;
  const unreadMessagesCount = privateMessages.filter((m) => !m.isRead).length;

  useEffect(() => {
    const current =
      userProfile?.username || userProfile?.displayName || currentUser?.displayName || '';
    setNameInput(current);
  }, [userProfile?.username, userProfile?.displayName, currentUser?.displayName]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoBusy(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      await updateProfilePhoto(compressed);
      showNotice('success', 'تم تحديث صورة البروفايل بنجاح.');
    } catch (err: any) {
      showNotice('error', err?.message || 'تعذر حفظ الصورة، يرجى المحاولة بصورة أخرى.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!photoSrc) return;
    setPhotoBusy(true);
    try {
      await updateProfilePhoto('');
      showNotice('success', 'تمت إزالة صورة البروفايل.');
    } catch (err: any) {
      showNotice('error', err?.message || 'تعذر إزالة الصورة.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!cooldown.canChange) {
      showNotice(
        'error',
        `لا يمكن تعديل الاسم حالياً. متبقي ${cooldown.daysRemaining} يوم لتتمكن من التعديل.`
      );
      return;
    }
    if (trimmed.length < 2 || trimmed.length > 50) {
      showNotice('error', 'يرجى كتابة اسم يتراوح بين حرفين و50 حرفاً.');
      return;
    }
    if (trimmed === displayName && userProfile?.lastNameChangeAt) {
      showNotice('error', 'الاسم الجديد مطابق للاسم الحالي.');
      return;
    }

    setNameBusy(true);
    try {
      await updateProfileName(trimmed);
      showNotice('success', 'تم تحديث اسمك بنجاح. التعديل القادم متاح بعد 30 يوماً.');
    } catch (err: any) {
      showNotice(
        'error',
        err?.message || 'تعذر تعديل الاسم. تأكد من مرور شهر كامل على آخر تعديل.'
      );
    } finally {
      setNameBusy(false);
    }
  };

  const handleCopyCode = (code: string, offerId: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedOfferId(offerId);
      setTimeout(() => setCopiedOfferId(null), 2000);
    });
  };

  const handleOpenOffer = (offer: PersonalOffer) => {
    if (!offer.isRead) {
      markPersonalOfferRead(offer.id);
    }
    if (offer.category) {
      navigateTo('category', offer.category);
    } else {
      navigateTo('discounts');
    }
  };

  const handleMessageClick = (msg: PrivateMessage) => {
    if (!msg.isRead) {
      markPrivateMessageRead(msg.id);
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-2 sm:space-y-4 text-right animate-fade-in pb-6" dir="rtl">
      {/* Page Header & Back Navigation */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-sm sm:text-2xl font-black text-white tracking-tight">
            البروفايل الشخصي
          </h1>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
            معلومات حسابك، الصورة الشخصية، العروض المخصصة لك ورسائلك الخاصة
          </p>
        </div>

        <button
          onClick={() => navigateTo('home')}
          className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>العودة للمتجر</span>
          <ArrowLeft size={13} />
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`p-2 sm:p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check size={15} className="text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle size={15} className="text-rose-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Identity Card */}
      <section className="glass-panel rounded-xl sm:rounded-3xl p-2 sm:p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 sm:gap-5">
          {/* Avatar + Photo Upload Controls */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <div className="relative">
              <div className="w-15 h-15 sm:w-22 sm:h-22 rounded-full overflow-hidden border-2 border-amber-400/50 bg-[#1a050d] flex items-center justify-center shadow-lg">
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={displayName}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-black text-amber-400 select-none">
                    {displayName.slice(0, 1)}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={photoBusy}
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 left-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg border-2 border-[#16030a] transition-transform active:scale-95 cursor-pointer disabled:opacity-50"
                title="إضافة أو تغيير الصورة"
                aria-label="إضافة أو تغيير صورة البروفايل"
              >
                {photoBusy ? (
                  <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera size={14} />
                )}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoSelect}
              className="hidden"
            />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                {photoSrc ? 'تغيير الصورة' : 'إضافة صورة'}
              </button>
              {photoSrc && (
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={handleRemovePhoto}
                  className="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 transition-colors cursor-pointer disabled:opacity-50"
                  title="حذف الصورة"
                  aria-label="حذف صورة البروفايل"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Core User Summary */}
          <div className="flex-1 text-center sm:text-right space-y-2.5 min-w-0 w-full">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-xl font-black text-white truncate">
                {displayName}
              </h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-[11px] text-slate-400 font-semibold">
                <span>{isAdmin ? 'مدير المتجر' : currentUser.isAnonymous ? 'ضيف' : 'عضو نيو فون'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-300 break-all">{cleanIdentifier}</span>
                <span aria-hidden="true">·</span>
                <span>انضم في {formatArabicDate(userProfile?.createdAt)}</span>
              </div>
            </div>

            {/* Clean Typographic Metrics Row */}
            <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/10">
              <div className="text-center sm:text-right">
                <div className="text-[10px] text-slate-400 font-semibold">الطلبات</div>
                <div className="text-sm sm:text-base font-black text-white mt-0.5">{orders.length}</div>
              </div>
              <div className="text-center sm:text-right">
                <div className="text-[10px] text-slate-400 font-semibold">عروضك الخاصة</div>
                <div className="text-sm sm:text-base font-black text-amber-400 mt-0.5">
                  {personalOffers.length}
                </div>
              </div>
              <div className="text-center sm:text-right">
                <div className="text-[10px] text-slate-400 font-semibold">رسائل غير مقروءة</div>
                <div className="text-sm sm:text-base font-black text-rose-400 mt-0.5">
                  {unreadMessagesCount}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Segmented Tabs */}
      <div
        role="tablist"
        aria-label="أقسام البروفايل"
        className="grid grid-cols-3 gap-1 p-1 rounded-xl sm:rounded-2xl bg-black/35 border border-white/10"
      >
        <button
          role="tab"
          aria-selected={activeTab === 'info'}
          onClick={() => setActiveTab('info')}
          className={`h-[30px] sm:h-8 px-1.5 sm:px-3 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
            activeTab === 'info'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <User size={13} />
          <span>معلوماتي والاسم</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'offers'}
          onClick={() => setActiveTab('offers')}
          className={`h-[30px] sm:h-8 px-1.5 sm:px-3 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
            activeTab === 'offers'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Tag size={13} />
          <span>عروضك الشخصية</span>
          {unreadOffersCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black leading-none">
              {unreadOffersCount}
            </span>
          )}
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'messages'}
          onClick={() => setActiveTab('messages')}
          className={`h-[30px] sm:h-8 px-1.5 sm:px-3 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
            activeTab === 'messages'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <MessageSquare size={13} />
          <span>رسائلك الخاصة</span>
          {unreadMessagesCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-black leading-none">
              {unreadMessagesCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: User Info & Monthly Name Update */}
      {activeTab === 'info' && (
        <div className="space-y-2 sm:space-y-4">
          {/* Monthly Name Edit Form */}
          <section className="glass-panel rounded-xl sm:rounded-2xl p-2 sm:p-5 space-y-2 sm:space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Edit3 size={16} className="text-amber-400 shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-white">تعديل الاسم</h3>
                  <p className="text-[11px] text-slate-400">
                    يحق لك تعديل اسم العرض مرة واحدة كل شهر (30 يوماً)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <Clock size={13} className={cooldown.canChange ? 'text-emerald-400' : 'text-amber-400'} />
                <span className={cooldown.canChange ? 'text-emerald-400' : 'text-amber-300'}>
                  {cooldown.canChange
                    ? 'التعديل متاح الآن'
                    : `متبقي ${cooldown.daysRemaining} يوم للتعديل القادم`}
                </span>
              </div>
            </div>

            <form onSubmit={handleNameSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300">
                  الاسم الظاهر في حسابك
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    maxLength={50}
                    disabled={!cooldown.canChange || nameBusy}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="اكتب اسمك الجديد..."
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <button
                    type="submit"
                    disabled={!cooldown.canChange || nameBusy}
                    className="h-8 sm:h-10 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-black text-xs transition-all cursor-pointer disabled:cursor-not-allowed shrink-0"
                  >
                    {nameBusy ? 'جاري الحفظ...' : 'حفظ الاسم الجديد'}
                  </button>
                </div>
              </div>

              {!cooldown.canChange && cooldown.nextAvailableDate && (
                <p className="text-[11px] text-amber-300/90 font-semibold">
                  آخر تعديل للاسم كان في {formatArabicDate(userProfile?.lastNameChangeAt)} — يمكنك
                  التعديل مجدداً بتاريخ {formatArabicDate(cooldown.nextAvailableDate)}.
                </p>
              )}
            </form>
          </section>

          {/* Read-only Account Details */}
          <section className="glass-panel rounded-xl sm:rounded-2xl p-2 sm:p-5 space-y-2 sm:space-y-3">
            <h3 className="text-xs sm:text-sm font-black text-white pb-2 border-b border-white/10">
              بيانات الحساب
            </h3>

            <div className="divide-y divide-white/5 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                  <User size={14} className="text-amber-400" />
                  <span>الاسم الحالي</span>
                </span>
                <span className="font-bold text-white">{displayName}</span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                  <Mail size={14} className="text-amber-400" />
                  <span>البريد الإلكتروني / الرقم</span>
                </span>
                <span className="font-mono font-bold text-slate-200 break-all">
                  {cleanIdentifier}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                  <Shield size={14} className="text-amber-400" />
                  <span>نوع الحساب</span>
                </span>
                <span className="font-bold text-slate-200">
                  {isAdmin
                    ? 'حساب مدير المتجر'
                    : currentUser.isAnonymous
                    ? 'حساب ضيف'
                    : 'حساب مسجل'}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                  <Calendar size={14} className="text-amber-400" />
                  <span>تاريخ إنشاء الحساب</span>
                </span>
                <span className="font-bold text-slate-200">
                  {formatArabicDate(userProfile?.createdAt)}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                  <ShoppingBag size={14} className="text-amber-400" />
                  <span>إجمالي الطلبات</span>
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('history')}
                  className="font-black text-amber-400 hover:underline cursor-pointer"
                >
                  {orders.length} طلب (عرض السجل)
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={signOut}
                className="h-8 sm:h-9 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-black transition-colors cursor-pointer"
              >
                تسجيل الخروج من الحساب
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Personal Offers Available Exclusively to This User */}
      {activeTab === 'offers' && (
        <section className="glass-panel rounded-xl sm:rounded-2xl p-2 sm:p-5 space-y-2.5 sm:space-y-4">
          <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-amber-400 shrink-0" />
              <div>
                <h3 className="text-xs sm:text-sm font-black text-white">
                  العروض المتوفرة لك شخصياً
                </h3>
                <p className="text-[11px] text-slate-400">
                  عروض وخصومات مخصصة لحسابك فقط ولا تظهر لباقي المستخدمين
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-400">
              {personalOffers.length} عرض
            </span>
          </div>

          {personalOffers.length === 0 ? (
            <div className="py-6 text-center space-y-1.5">
              <Tag size={24} className="mx-auto text-slate-500" />
              <p className="text-xs sm:text-sm font-bold text-slate-300">
                لا توجد عروض شخصية متاحة لحسابك حالياً
              </p>
              <p className="text-[11px] text-slate-400">
                عند إرسال أي عرض أو كوبون خاص بك من الإدارة سيظهر هنا فوراً.
              </p>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {personalOffers.map((offer) => (
                <div
                  key={offer.id}
                  onClick={() => !offer.isRead && markPersonalOfferRead(offer.id)}
                  className={`p-2 sm:p-4 rounded-xl border transition-colors space-y-2 ${
                    offer.isRead
                      ? 'bg-black/25 border-white/10'
                      : 'bg-amber-500/10 border-amber-400/40'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        {!offer.isRead && (
                          <span className="text-amber-400 font-black">جديد</span>
                        )}
                        {offer.discountText && (
                          <>
                            {!offer.isRead && <span aria-hidden="true">·</span>}
                            <span className="text-rose-300 font-bold">{offer.discountText}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatArabicDate(offer.createdAt)}</span>
                      </div>
                      <h4 className="text-sm font-black text-white">{offer.title}</h4>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {offer.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {offer.discountCode && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyCode(offer.discountCode!, offer.id);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 hover:border-amber-400/50 text-[11px] font-mono font-black text-amber-400 cursor-pointer transition-colors"
                        >
                          <span>{offer.discountCode}</span>
                          {copiedOfferId === offer.id ? (
                            <Check size={12} className="text-emerald-400" />
                          ) : (
                            <Copy size={12} className="text-slate-400" />
                          )}
                        </button>
                      )}
                      {offer.expiresAt && (
                        <span className="text-[11px] text-slate-400">
                          ينتهي في: {formatArabicDate(offer.expiresAt)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenOffer(offer);
                      }}
                      className="h-8 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>استفد من العرض</span>
                      <ArrowLeft size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: Private Messages Delivered Exclusively to This User */}
      {activeTab === 'messages' && (
        <section className="glass-panel rounded-xl sm:rounded-2xl p-2 sm:p-5 space-y-2.5 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 sm:pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MessageSquare size={15} className="text-emerald-400 shrink-0" />
              <div>
                <h3 className="text-xs sm:text-sm font-black text-white">الرسائل الخاصة بك فقط</h3>
                <p className="text-[11px] text-slate-400">
                  الرسائل والتنبيهات المرسلة إلى حسابك الشخصي دون غيرك
                </p>
              </div>
            </div>

            {unreadMessagesCount > 0 && (
              <button
                type="button"
                onClick={markAllPrivateMessagesRead}
                className="h-8 px-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <CheckCheck size={12} />
                <span>تحديد الكل كمقروء</span>
              </button>
            )}
          </div>

          {privateMessages.length === 0 ? (
            <div className="py-8 text-center space-y-1.5">
              <MessageSquare size={26} className="mx-auto text-slate-500" />
              <p className="text-xs sm:text-sm font-bold text-slate-300">صندوق رسائلك الخاصة فارغ</p>
              <p className="text-[11px] text-slate-400">
                أي رسالة موجهة لك شخصياً من إدارة نيو فون ستصلك هنا بشكل خاص.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {privateMessages.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => handleMessageClick(msg)}
                  className={`py-3 px-2.5 rounded-xl transition-colors cursor-pointer space-y-1.5 ${
                    msg.isRead ? 'opacity-85 hover:bg-white/5' : 'bg-emerald-500/10 hover:bg-emerald-500/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1.5">
                      {!msg.isRead && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                      )}
                      <span className="font-bold text-slate-200">{msg.senderName}</span>
                      {msg.tag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{msg.tag}</span>
                        </>
                      )}
                    </div>
                    <span>{formatArabicDate(msg.createdAt)}</span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-black text-white">{msg.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {msg.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
