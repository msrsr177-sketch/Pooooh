/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Mail, 
  Eye, 
  EyeOff,
  UserPlus,
  LogIn,
  KeyRound,
  User,
  Smartphone
} from 'lucide-react';
import { motion } from 'motion/react';

export const LoginScreen: React.FC = () => {
  const { signIn, signUp, signInAsGuest, resetPassword } = useAuth();
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const normalizeDigits = (val: string) => {
    const easternArabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    let clean = val;
    for (let i = 0; i < 10; i++) {
      clean = clean.replace(new RegExp(easternArabic[i], 'g'), String(i));
    }
    return clean;
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
  };

  // Unified 6-digit numeric passcode for all accounts
  const handlePasswordChange = (val: string) => {
    const clean = normalizeDigits(val);
    const digitsOnly = clean.replace(/\D/g, '').slice(0, 6);
    setPassword(digitsOnly);
  };

  // Validate inputs
  const validateInputs = () => {
    const cleanIdentifier = email.trim();
    if (!cleanIdentifier) {
      setErrorMsg('فضلاً، أدخل البريد الإلكتروني أو رقم الهاتف أولاً.');
      return false;
    }
    if (/[\u0600-\u06FF]/.test(cleanIdentifier)) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني أو رقم الهاتف فقط (الاسم العربي للعرض فقط ولا يُستخدم لتسجيل الدخول).');
      return false;
    }

    const cleanPass = password.trim();
    if (!cleanPass) {
      setErrorMsg('فضلاً، أدخل رمز الدخول المكون من 6 أرقام.');
      return false;
    }
    if (!/^\d{6}$/.test(cleanPass)) {
      setErrorMsg('رمز الدخول يجب أن يتكون من 6 أرقام فقط (مثال: 123456).');
      return false;
    }
    return true;
  };

  // Request notification permissions immediately on mount
  React.useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission().catch(err => {
        console.warn('Notification permission request skipped on mount:', err);
      });
    }
  }, []);

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setErrorMsg('الرجاء كتابة البريد الإلكتروني الخاص بك أولاً في الحقل المخصص.');
      return;
    }
    setErrorMsg(null);
    setResetSuccessMsg(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setResetSuccessMsg(`تم إرسال رابط آمن لإعادة تعيين الرمز السري بنجاح.`);
    } catch (err: any) {
      console.warn('Reset password error:', err?.code || err?.message);
      let readableError = 'فشل إرسال رابط إعادة تعيين الرمز. تأكد من صحة البيانات المدخلة.';
      if (err.code === 'auth/invalid-email') {
        readableError = 'صيغة البريد الإلكتروني غير صالحة.';
      } else if (err.code === 'auth/user-not-found') {
        readableError = 'لم نجد هذا الحساب في متجرنا. الرجاء التأكد من كتابة البريد بشكل دقيق.';
      }
      setErrorMsg(readableError);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;
    
    setErrorMsg(null);
    setLoading(true);

    try {
      if (isRegister) {
        await signUp(email.trim(), password, username.trim() || undefined);
      } else {
        await signIn(email.trim(), password);
      }
      // Immediate permission trigger on successful login/sign up
      if (typeof window !== 'undefined' && 'Notification' in window) {
        window.Notification.requestPermission().catch((err) => console.warn(err));
      }
    } catch (err: any) {
      console.warn('Auth submit notice:', err?.code || err?.message);
      let readableError = 'خطأ أثناء تسجيل الدخول أو التسجيل. يرجى مراجعة البيانات المدخلة.';
      
      if (err.code === 'auth/invalid-credential') {
        readableError = 'رمز الدخول (6 أرقام) غير صحيح أو الحساب غير مسجل بعد. تأكد من كتابة البيانات بشكل سليم.';
      } else if (err.code === 'auth/wrong-password') {
        readableError = 'رمز الدخول (6 أرقام) غير صحيح. يرجى إدخال الرمز الصحيح الخاص بك.';
      } else if (err.code === 'auth/user-not-found') {
        readableError = 'هذا الحساب غير مسجل لدينا. اضغط على "إنشاء حساب جديد" بالأسفل لإنشاء حسابك مجاناً.';
      } else if (err.code === 'auth/email-already-in-use') {
        readableError = 'هذا البريد الإلكتروني أو الرقم مسجل لدينا بالفعل! يرجى الانتقال إلى صفحة تسجيل الدخول.';
      } else if (err.code === 'auth/weak-password') {
        readableError = 'رمز الدخول يجب أن يتكون من 6 أرقام.';
      } else if (err.code === 'auth/invalid-email') {
        readableError = 'صيغة البريد الإلكتروني أو رقم الهاتف غير صالحة. يرجى التحقق من كتابتها بدون أحرف عربية.';
      } else if (err.code === 'auth/operation-not-allowed') {
        readableError = 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل حالياً في Firebase Console (Authentication -> Sign-in method).';
      } else if (err.code === 'auth/unauthorized-domain') {
        readableError = 'نطاق الموقع غير مصرح به في إعدادات Firebase Authentication (Authorized domains).';
      } else if (err.code === 'auth/too-many-requests') {
        readableError = 'تم حظر الدخول مؤقتاً بسبب محاولات خاطئة متكررة. يرجى المحاولة بعد قليل.';
      } else if (err.code === 'auth/network-request-failed') {
        readableError = 'فشل الاتصال بالإنترنت! يرجى التحقق من اتصالك بالشبكة والمحاولة مجدداً.';
      }
      setErrorMsg(readableError);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInAsGuest();
      // Immediate permission trigger on successful guest login
      if (typeof window !== 'undefined' && 'Notification' in window) {
        window.Notification.requestPermission().catch((err) => console.warn(err));
      }
    } catch (err: any) {
      console.warn('Guest login notice:', err?.code || err?.message);
      if (err.code === 'auth/operation-not-allowed') {
        setErrorMsg('الدخول كضيف (Anonymous) غير مفعّل في إعدادات Firebase Console.');
      } else {
        setErrorMsg('فشل الدخول كضيف. يرجى التحقق من اتصال الإنترنت في جهازك.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-3 relative overflow-hidden bg-[#020617] text-right">
      
      {/* Dynamic Background Mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(245,158,11,0.15),rgba(255,255,255,0))]" />
      
      {/* Decorative ambient blurred orbs */}
      <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-amber-600/5 blur-3xl pointer-events-none" />

      {/* Main Elegant Glassmorphic Box */}
      <div className="w-full max-w-sm rounded-2xl sm:rounded-3xl border border-white/10 bg-[#070e24]/75 p-4 sm:p-6 backdrop-blur-xl shadow-2xl space-y-4 z-10 animate-zoom-in relative">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center space-y-2 pt-1 select-none">
          <motion.div
            animate={{ 
              y: [0, -5, 0],
              rotate: [-4, 4, -4],
              scale: [1, 1.05, 1]
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-lg shadow-amber-500/20"
          >
            <Smartphone size={24} className="text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]" />
          </motion.div>
          <div className="text-center space-y-0.5">
            <h1 className="text-lg sm:text-xl font-black text-white tracking-wide">نيو فون</h1>
            <p className="text-[11px] text-amber-500/90 font-extrabold tracking-wide">بوابة شحن الألعاب والخدمات الرقمية</p>
          </div>
        </div>

        {/* Beautiful Dialog Window for Errors */}
        {errorMsg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm rounded-[24px] border border-amber-500/20 bg-[#070e24] p-6 text-center space-y-4 shadow-2xl relative overflow-hidden select-none">
              <div className="absolute -top-12 -left-12 w-24 h-24 rounded-full bg-amber-500/5 blur-xl" />
              
              <div className="inline-flex p-4 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
                <span className="text-3xl">⚠️</span>
              </div>
              <h3 className="text-base font-black text-white">تنبيه نيو فون 📱</h3>
              <p className="text-slate-300 text-xs leading-relaxed font-bold">
                {errorMsg}
              </p>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl transition-all cursor-pointer shadow-lg shadow-amber-500/15 text-xs"
              >
                موافق
              </button>
            </div>
          </div>
        )}

        {/* Beautiful Dialog Window for Reset Success */}
        {resetSuccessMsg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm rounded-[24px] border border-green-500/20 bg-[#070e24] p-6 text-center space-y-4 shadow-2xl relative overflow-hidden select-none">
              
              <div className="inline-flex p-4 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                <span className="text-3xl">✉️</span>
              </div>
              <h3 className="text-base font-black text-white">إشعار نيو فون 📱</h3>
              <p className="text-slate-300 text-xs leading-relaxed font-bold">
                {resetSuccessMsg}
              </p>
              <button
                type="button"
                onClick={() => setResetSuccessMsg(null)}
                className="w-full py-2.5 bg-green-500 hover:bg-green-600 text-white font-black rounded-xl transition-all cursor-pointer shadow-lg shadow-green-500/15 text-xs"
              >
                موافق
              </button>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleAuthSubmit} className="space-y-3">
          
          {/* Required Email or Phone input (No Arabic name allowed for login) */}
          <div className="space-y-1 text-right">
            <label className="text-[11px] sm:text-xs font-bold text-slate-300 flex items-center justify-start gap-1">
              <Mail size={13} className="text-amber-500" />
              <span>البريد الإلكتروني أو رقم الهاتف</span>
              <span className="text-rose-400 font-black">*</span>
            </label>
            <div className="relative">
              <input 
                type="text"
                required
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="أدخل بريدك الإلكتروني أو رقم الهاتف..."
                className="w-full bg-[#030715] border border-white/10 text-white rounded-xl px-3.5 py-2.5 placeholder:text-slate-500 text-xs focus:outline-none focus:border-amber-500 transition-colors text-right pl-9 pr-3.5"
              />
              <span className="absolute left-3 top-2.5 text-slate-500 pointer-events-none">
                <Mail size={15} />
              </span>
            </div>
          </div>

          {/* Secondary / Optional Arabic Display Name (Shown on Register only, cannot be used to sign in) */}
          {isRegister && (
            <div className="space-y-1 text-right">
              <label className="text-[11px] sm:text-xs font-bold text-slate-300 flex items-center justify-start gap-1.5">
                <User size={13} className="text-slate-400" />
                <span>الاسم بالعربي</span>
                <span className="text-[10px] text-slate-400 font-semibold">(ثانوي / اختياري)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={40}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="مثال: أحمد علي (للعرض فقط، لا يُستخدم لتسجيل الدخول)"
                  className="w-full bg-[#030715] border border-white/10 text-white rounded-xl px-3.5 py-2.5 placeholder:text-slate-500 text-xs focus:outline-none focus:border-amber-500 transition-colors text-right pl-9 pr-3.5"
                />
                <span className="absolute left-3 top-2.5 text-slate-500 pointer-events-none">
                  <User size={15} />
                </span>
              </div>
            </div>
          )}

          {/* Unified 6-Digit Passcode Input */}
          <div className="space-y-1.5 text-right">
            <div className="flex items-center justify-between">
              <label className="text-[11px] sm:text-xs font-black text-slate-200 flex items-center gap-1.5">
                <KeyRound size={14} className="text-amber-400" />
                <span>رمز الدخول (6 أرقام فقط) 🔢</span>
              </label>
              <span className="text-[10px] text-amber-400 font-mono font-bold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                {password.length}/6 أرقام
              </span>
            </div>

            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                placeholder="••••••"
                className="w-full bg-[#030715] border border-white/10 text-white rounded-xl px-3.5 py-2.5 placeholder:text-slate-600 text-base font-black font-mono tracking-[0.45em] text-center focus:outline-none focus:border-amber-400 transition-colors select-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-slate-500 hover:text-white transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {/* 6 Digit Slots Visual Indicator */}
            <div className="flex items-center justify-center gap-1.5 pt-0.5">
              {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                const isFilled = password.length > slotIdx;
                const isCurrent = password.length === slotIdx;
                return (
                  <div
                    key={slotIdx}
                    className={`w-3 h-3 rounded-full transition-all duration-200 flex items-center justify-center border ${
                      isFilled 
                        ? 'bg-amber-400 border-amber-300 shadow-md shadow-amber-400/40 scale-110' 
                        : isCurrent
                        ? 'bg-amber-400/20 border-amber-400/60 animate-pulse'
                        : 'bg-white/5 border-white/10'
                    }`}
                  />
                );
              })}
            </div>
            
            {!isRegister && (
              <div className="flex justify-start pt-0.5 px-1">
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="text-[11px] text-amber-500 hover:text-amber-400 font-bold underline cursor-pointer transition-colors"
                >
                  هل نسيت الرمز السري؟ استرجعه هنا ✉️
                </button>
              </div>
            )}
          </div>

          {/* Core Auth Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 sm:py-3 bg-amber-500 hover:bg-amber-600 active:scale-98 disabled:bg-amber-500/50 text-slate-950 font-black rounded-xl cursor-pointer transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 text-xs font-extrabold mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : isRegister ? (
              <>
                <UserPlus size={15} />
                <span>تأكيد إنشاء حساب نيو فون جديد ✨</span>
              </>
            ) : (
              <>
                <LogIn size={15} />
                <span>تسجيل الدخول للمتجر 📱</span>
              </>
            )}
          </button>

          {/* Separator */}
          <div className="relative my-2.5">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="bg-[#070e24] px-2.5 font-semibold text-slate-400">أو تصفح المتجر مباشرة</span>
            </div>
          </div>

          {/* Guest Account Login Link (Requested: تسجيل كضيف) */}
          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={loading}
            className="w-full py-2.5 bg-[#0a1535] hover:bg-[#0e1d4b] border border-white/5 active:scale-98 text-amber-400 font-black rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 text-xs"
          >
            <User size={15} />
            <span>الدخول الفوري كضيف سريع 👤</span>
          </button>

        </form>

        {/* Toggle between Login and Register with styled switch */}
        <div className="pt-2 text-center text-xs border-t border-white/5 flex items-center justify-between text-right">
          <span className="text-slate-400 font-medium">
            {isRegister ? 'لديك حساب بالفعل بداخل المتجر؟' : 'ليس لديك حساب نيو فون حتى الآن؟'}
          </span>
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setErrorMsg(null);
            }}
            className="text-amber-500 hover:text-amber-400 font-extrabold cursor-pointer transition-colors flex items-center gap-1 hover:underline"
          >
            <span>{isRegister ? 'تسجيل دخول 🔐' : 'إنشاء حساب جديد ✨'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
