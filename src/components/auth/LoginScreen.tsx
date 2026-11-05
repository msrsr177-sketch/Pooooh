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
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Convert Eastern Arabic numerals (٠-٩) to Western (0-9), restrict to digits, max 4 chars
  const handlePasswordChange = (val: string) => {
    const easternArabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    let clean = val;
    for (let i = 0; i < 10; i++) {
      clean = clean.replace(new RegExp(easternArabic[i], 'g'), String(i));
    }
    const digitsOnly = clean.replace(/\D/g, '').slice(0, 4);
    setPassword(digitsOnly);
  };

  // Validate inputs
  const validateInputs = () => {
    if (!email.trim()) {
      setErrorMsg('فضلاً، أدخل البريد الإلكتروني أو رقم الهاتف أولاً.');
      return false;
    }
    const cleanPass = password.trim();
    if (!cleanPass) {
      setErrorMsg('فضلاً، أدخل رمز الدخول المكون من 4 أرقام.');
      return false;
    }
    if (cleanPass.length !== 4) {
      setErrorMsg('رمز الدخول يجب أن يتكون من 4 أرقام فقط (مثال: 1234).');
      return false;
    }
    return true;
  };

  // Request notification permissions immediately on mount
  React.useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      window.Notification.requestPermission().catch(err => {
        console.error('Failed to request notification permission on login mount:', err);
      });
    }
  }, []);

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setErrorMsg('الرجاء كتابة البريد الإلكتروني أو رقم الهاتف الخاص بك أولاً في الحقل المخصص.');
      return;
    }
    setErrorMsg(null);
    setResetSuccessMsg(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setResetSuccessMsg(`تم إرسال رابط آمن لإعادة تعيين الرمز السري بنجاح.`);
    } catch (err: any) {
      console.error(err);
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
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
      // Immediate permission trigger on successful login/sign up
      if (typeof window !== 'undefined' && 'Notification' in window) {
        window.Notification.requestPermission().catch(console.error);
      }
    } catch (err: any) {
      console.error(err);
      let readableError = 'خطأ أثناء تسجيل الدخول أو التسجيل. يرجى مراجعة البيانات المدخلة.';
      
      if (err.code === 'auth/invalid-credential') {
        readableError = 'رمز الدخول (4 أرقام) غير صحيح أو الحساب غير مسجل بعد. تأكد من كتابة البيانات بشكل سليم.';
      } else if (err.code === 'auth/wrong-password') {
        readableError = 'رمز الدخول (4 أرقام) غير صحيح. يرجى إدخال الرمز الصحيح الخاص بك.';
      } else if (err.code === 'auth/user-not-found') {
        readableError = 'هذا الحساب غير مسجل لدينا. اضغط على "إنشاء حساب جديد" بالأسفل لإنشاء حسابك مجاناً.';
      } else if (err.code === 'auth/email-already-in-use') {
        readableError = 'هذا الحساب مسجل لدينا بالفعل! يرجى الانتقال إلى صفحة تسجيل الدخول.';
      } else if (err.code === 'auth/weak-password') {
        readableError = 'رمز الدخول يجب أن يتكون من 4 أرقام فقط.';
      } else if (err.code === 'auth/invalid-email') {
        readableError = 'صيغة البريد الإلكتروني غير صالحة. يرجى التحقق من كتابتها بشكل سليم.';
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
        window.Notification.requestPermission().catch(console.error);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('فشل الدخول كضيف. يرجى التحقق من اتصال الإنترنت في جهازك.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-[#020617] text-right">
      
      {/* Dynamic Background Mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(245,158,11,0.15),rgba(255,255,255,0))]" />
      
      {/* Decorative ambient blurred orbs */}
      <div className="absolute top-1/4 right-1/4 w-80 h-80 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 rounded-full bg-amber-600/5 blur-3xl pointer-events-none" />

      {/* Main Elegant Glassmorphic Box */}
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#070e24]/75 p-6 md:p-8 backdrop-blur-xl shadow-2xl space-y-6 z-10 animate-zoom-in relative">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center space-y-3 pt-3 select-none">
          <motion.div
            animate={{ 
              y: [0, -6, 0],
              rotate: [-4, 4, -4],
              scale: [1, 1.05, 1]
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-lg shadow-amber-500/20"
          >
            <Smartphone size={32} className="text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]" />
          </motion.div>
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-black text-white tracking-wide">نيو فون</h1>
            <p className="text-xs text-amber-500/90 font-extrabold tracking-wide">بوابة شحن الألعاب والخدمات الرقمية</p>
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
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          
          {/* Email or Phone input */}
          <div className="space-y-1.5 text-right">
            <label className="text-xs font-bold text-slate-300 flex items-center justify-start gap-1">
              <Mail size={14} className="text-amber-500" />
              <span>البريد الإلكتروني أو رقم الهاتف</span>
            </label>
            <div className="relative">
              <input 
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="أدخل بريدك الإلكتروني أو رقم الهاتف..."
                className="w-full bg-[#030715] border border-white/10 text-white rounded-2xl px-4 py-3 placeholder:text-slate-500 text-xs focus:outline-none focus:border-amber-500 transition-colors text-right pl-10 pr-4"
              />
              <span className="absolute left-3.5 top-3.5 text-slate-500 pointer-events-none">
                <Mail size={16} />
              </span>
            </div>
          </div>

          {/* 4-Digit Passcode Input */}
          <div className="space-y-2 text-right">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-200 flex items-center gap-1.5">
                <KeyRound size={15} className="text-amber-400" />
                <span>رمز الدخول (4 أرقام فقط) 🔢</span>
              </label>
              <span className="text-[11px] text-amber-400 font-mono font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/20">
                {password.length}/4 أرقام
              </span>
            </div>

            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                required
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                placeholder="••••"
                className="w-full bg-[#030715] border border-white/10 text-white rounded-2xl px-4 py-3 placeholder:text-slate-600 text-lg font-black font-mono tracking-[0.6em] text-center focus:outline-none focus:border-amber-400 transition-colors select-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3.5 top-3.5 text-slate-500 hover:text-white transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* 4 Digit Slots Visual Indicator */}
            <div className="flex items-center justify-center gap-2.5 pt-1">
              {[0, 1, 2, 3].map((slotIdx) => {
                const isFilled = password.length > slotIdx;
                const isCurrent = password.length === slotIdx;
                return (
                  <div
                    key={slotIdx}
                    className={`w-3.5 h-3.5 rounded-full transition-all duration-200 flex items-center justify-center border ${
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
              <div className="flex justify-start pt-1 px-1">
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
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 active:scale-98 disabled:bg-amber-500/50 text-slate-950 font-black rounded-2xl cursor-pointer transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 text-xs font-extrabold mt-4"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : isRegister ? (
              <>
                <UserPlus size={16} />
                <span>تأكيد إنشاء حساب نيو فون جديد ✨</span>
              </>
            ) : (
              <>
                <LogIn size={16} />
                <span>تسجيل الدخول للمتجر 📱</span>
              </>
            )}
          </button>

          {/* Separator */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="bg-[#070e24] px-3 font-semibold text-slate-400">أو تصفح المتجر مباشرة</span>
            </div>
          </div>

          {/* Guest Account Login Link (Requested: تسجيل كضيف) */}
          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={loading}
            className="w-full py-3 bg-[#0a1535] hover:bg-[#0e1d4b] border border-white/5 active:scale-98 text-amber-400 font-black rounded-2xl cursor-pointer transition-all flex items-center justify-center gap-2 text-xs"
          >
            <User size={16} />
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
