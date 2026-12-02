/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Play, 
  Pause, 
  ShieldCheck, 
  BatteryCharging, 
  Wifi, 
  ChevronLeft,
  Flame,
  Smartphone,
  Bot
} from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';

export const BrokenToFixedPhoneWidget: React.FC = React.memo(() => {
  const { navigateTo, toggleAiChat } = useStore();
  const [stage, setStage] = useState<number>(0); // 0 to 4 (5 stages)
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Auto progression every 2.4 seconds if playing
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setStage((prev) => (prev + 1) % 5);
    }, 2800);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const stagesData = [
    {
      step: 1,
      title: 'الهاتف مكسور ومتعطل 💥',
      badge: 'أعطال الشاشة وتلف الزجاج',
      badgeColor: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      description: 'كسر حاد في زجاج الشاشة الأمامي مع تلف مستشعر اللمس وتوقف عرض البيانات.',
      percentage: 15,
      statusText: 'حالة الجهاز: بحاجة لتبديل شاشة وفحص فوري ⚠️',
      glowColor: 'rgba(225, 29, 72, 0.4)',
      accentColor: 'text-rose-400'
    },
    {
      step: 2,
      title: 'الفحص والتشخيص الهندسي 🔬',
      badge: 'فحص المكونات والمعالج',
      badgeColor: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      description: 'تشغيل أشعة المسح الليزري لفحص المذربورد والدوائر الكهربائية واختبار فولتية البطارية.',
      percentage: 40,
      statusText: 'جاري فحص الآيسيات واللوحة الأم بدقة 🔍',
      glowColor: 'rgba(245, 158, 11, 0.4)',
      accentColor: 'text-amber-400'
    },
    {
      step: 3,
      title: 'لحام القطع واستبدال الشاشة 🛠️',
      badge: 'صيانة هاردوير دقيقة',
      badgeColor: 'bg-red-500/15 text-red-300 border-red-500/30',
      description: 'تركيب شاشة OLED أصلية جديدة، تلحيم الوصلات الدقيقة ومعالجة الكسور بالكامل.',
      percentage: 65,
      statusText: 'جاري إغلاق الشقوق ولحام الشاشة الجديدة ⚡',
      glowColor: 'rgba(239, 68, 68, 0.4)',
      accentColor: 'text-red-400'
    },
    {
      step: 4,
      title: 'البرمجة وفك القيود 💻',
      badge: 'سوفتوير وتحديث النظام',
      badgeColor: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
      description: 'إعادة برمجة السوفتوير، فك حماية FRP وتخطي الرموز، وتحميل التحديث الرسمي وتفريغ الذاكرة.',
      percentage: 88,
      statusText: 'جاري تفليش النظام وتجاوز الحسابات بنجاح 🚀',
      glowColor: 'rgba(168, 85, 247, 0.4)',
      accentColor: 'text-violet-400'
    },
    {
      step: 5,
      title: 'تم الإصلاح والتجديد 100% ✨📱',
      badge: 'جاهز للاستخدام ومضمون',
      badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      description: 'الهاتف يعمل الآن بكامل طاقته وشاشته براقة تماماً بدون أي خدوش مع فحص شامل وضمان حقيقي!',
      percentage: 100,
      statusText: 'تمت الصيانة والبرمجة بنجاح! جاهز للتسليم 🌟',
      glowColor: 'rgba(16, 185, 129, 0.4)',
      accentColor: 'text-emerald-400'
    }
  ];

  const current = stagesData[stage];

  return (
    <section 
      id="phone-repair-interactive-showcase" 
      className="relative overflow-hidden rounded-2xl border border-rose-900/30 bg-gradient-to-br from-[#2b0611]/90 via-[#1a030a]/95 to-[#120106]/95 p-4 sm:p-5 md:p-6 shadow-2xl backdrop-blur-sm"
      dir="rtl"
    >
      {/* Decorative ambient radial glows */}
      <div 
        className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-60"
        style={{ background: current.glowColor }}
      />
      <div className="absolute -bottom-10 -left-10 w-52 h-52 bg-rose-950/40 rounded-full blur-3xl pointer-events-none" />

      {/* Header Tag and Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 relative z-10 border-b border-white/8 pb-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-950/60 border border-rose-500/25 text-rose-300 text-[11px] font-black mb-1.5 shadow-sm">
            <Wrench size={12} className="text-rose-400" />
            <span>محاكي صيانة وبرمجة نيو فون المباشر</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
          </div>
          <h2 className="text-base sm:text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <span>شاهد كيف يتحول هاتفك المكسور إلى جديد كلياً 📱🛠️</span>
          </h2>
          <p className="text-[11px] sm:text-xs text-rose-200/80 mt-0.5 max-w-2xl font-medium leading-relaxed">
            نوفر في نيو فون أحدث تقنيات الليزر لاستبدال الشاشات وصيانة المذربورد المعقدة، بجانب برمجة السوفتوير وفك الشفرات والعملات الرقمية الفورية.
          </p>
        </div>

        {/* Play / Pause / Reset controls */}
        <div className="flex items-center gap-1.5 shrink-0 self-start md:self-center">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-2.5 py-1.5 bg-rose-900/30 hover:bg-rose-900/50 border border-rose-500/20 text-rose-200 hover:text-white rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل العرض التلقائي'}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying ? 'إيقاف مؤقت' : 'تشغيل تلقائي'}</span>
          </button>

          <button
            onClick={() => {
              setStage(0);
              setIsPlaying(false);
            }}
            className="p-1.5 bg-rose-900/30 hover:bg-rose-900/50 border border-rose-500/20 text-rose-200 hover:text-white rounded-xl text-xs transition-all cursor-pointer"
            title="إعادة المحاكاة من الصفر"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Phone Model (Left/Center) + Step-by-Step Info & Actions (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center relative z-10">

        {/* PHONE VISUAL MODEL (Cols 1-5) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          
          {/* Outer Phone Shell */}
          <div className="relative w-[190px] sm:w-[220px] h-[350px] sm:h-[395px] rounded-[36px] p-2.5 bg-gradient-to-b from-stone-800 via-stone-900 to-stone-950 shadow-[0_16px_40px_rgba(0,0,0,0.8)] border-[3px] border-stone-700/60 select-none">
            
            {/* Side hardware buttons */}
            <div className="absolute -left-[5px] top-24 w-[3px] h-9 bg-stone-700 rounded-l" />
            <div className="absolute -left-[5px] top-36 w-[3px] h-12 bg-stone-700 rounded-l" />
            <div className="absolute -left-[5px] top-52 w-[3px] h-12 bg-stone-700 rounded-l" />
            <div className="absolute -right-[5px] top-28 w-[3px] h-16 bg-stone-700 rounded-r" />

            {/* Inner Display Screen */}
            <div className="relative w-full h-full rounded-[34px] overflow-hidden flex flex-col justify-between p-3.5 transition-all duration-700 bg-gradient-to-b from-[#180309] via-[#2d0510] to-[#0f0105] border border-rose-950">
              
              {/* Dynamic Island / Speaker notch */}
              <div className="relative z-30 flex items-center justify-between px-3 pt-0.5 text-[10px] text-white/70 font-mono">
                <span>09:41</span>
                <div className="w-20 h-5 bg-black rounded-full flex items-center justify-center gap-1.5 border border-stone-800/80 shadow-inner px-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-stone-900 border border-stone-800" />
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-900/60" />
                </div>
                <div className="flex items-center gap-1.5">
                  <Wifi size={11} />
                  <BatteryCharging size={13} className={stage === 4 ? 'text-emerald-400' : 'text-amber-400'} />
                </div>
              </div>

              {/* Laser Diagnostic Scan Line (Stage 1 & 2) */}
              {(stage === 1 || stage === 2) && (
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-scanline z-20 pointer-events-none" />
              )}

              {/* SVR CRACKS OVERLAY (Disappears gradually as stage increases) */}
              <svg 
                className="absolute inset-0 w-full h-full pointer-events-none z-10 transition-opacity duration-700"
                style={{ 
                  opacity: stage === 0 ? 0.95 : stage === 1 ? 0.8 : stage === 2 ? 0.4 : stage === 3 ? 0.15 : 0 
                }}
                viewBox="0 0 260 480" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Spiderweb cracks radiating out */}
                <path d="M190 110 L150 70 L90 40 L40 60" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
                <path d="M190 110 L230 80 L255 100" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
                <path d="M190 110 L170 170 L130 220 L70 260 L20 310" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.95" />
                <path d="M170 170 L210 210 L240 280" stroke="#ffffff" strokeWidth="1.6" opacity="0.85" />
                <path d="M130 220 L160 290 L120 360 L140 430" stroke="#ffffff" strokeWidth="2.2" opacity="0.9" />
                <path d="M70 260 L90 340 L50 410 L20 460" stroke="#ffffff" strokeWidth="1.7" opacity="0.8" />
                
                {/* Secondary micro-fractures */}
                <path d="M150 70 L165 40 M90 40 L70 10 M130 220 L100 210 M160 290 L200 320 L230 390" stroke="#e2e8f0" strokeWidth="1.1" opacity="0.75" />
                <path d="M120 360 L80 370 M140 430 L180 460 M40 60 L10 80" stroke="#cbd5e1" strokeWidth="1.2" opacity="0.7" />

                {/* Glass shatter highlights */}
                <polygon points="175,100 190,85 185,115" fill="rgba(255,255,255,0.4)" />
                <polygon points="190,110 210,120 195,135" fill="rgba(255,255,255,0.3)" />
                <polygon points="140,210 160,230 135,240" fill="rgba(255,255,255,0.25)" />
              </svg>

              {/* Phone Center Content: Pure Smooth Animated Mobile Icon Inside Circle */}
              <div className="relative z-20 flex-1 flex flex-col items-center justify-center text-center p-2">
                <div className="relative flex items-center justify-center my-auto">
                  {/* Outer smooth glowing aura pulse */}
                  <motion.div
                    animate={{
                      scale: [1, 1.18, 1],
                      opacity: [0.35, 0.75, 0.35]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute w-28 h-28 rounded-full blur-xl pointer-events-none"
                    style={{ background: current.glowColor }}
                  />

                  {/* Clean Circle Container with Smooth Motion */}
                  <motion.div
                    animate={{
                      scale: [1, 1.05, 1],
                      boxShadow: [
                        `0 0 20px ${current.glowColor}`,
                        `0 0 35px ${current.glowColor}`,
                        `0 0 20px ${current.glowColor}`
                      ]
                    }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-b from-stone-900/90 via-black/80 to-stone-950/95 border-2 border-white/20 flex items-center justify-center backdrop-blur-sm overflow-hidden"
                  >
                    {/* Ambient radial reflection inside circle */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.15),transparent_70%)] pointer-events-none" />

                    {/* Ultra-Smooth Animated Mobile Phone Icon */}
                    <motion.div
                      animate={{
                        y: [0, -8, 0],
                        rotate: stage === 0 ? [-3, 3, -3] : stage === 4 ? [0, 5, -5, 0] : [-4, 4, -4],
                        scale: [1, 1.06, 1]
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="relative z-10 flex items-center justify-center"
                    >
                      <Smartphone 
                        size={48} 
                        className={`transition-colors duration-700 ${
                          stage === 4 ? 'text-emerald-400' : stage === 0 ? 'text-rose-400' : 'text-amber-400'
                        }`} 
                      />
                    </motion.div>
                  </motion.div>
                </div>
              </div>

              {/* Bottom Phone Bar / Home Indicator */}
              <div className="relative z-20 flex flex-col items-center gap-1 pt-2">
                <span className="text-[8px] text-stone-400 font-mono tracking-widest">NEW PHONE REPAIR</span>
                <div className="w-24 h-1 bg-white/60 rounded-full" />
              </div>

            </div>
          </div>

          {/* Quick Stage Slider Thumbnails */}
          <div className="flex items-center gap-1.5 mt-4">
            {stagesData.map((s, idx) => (
              <button
                key={s.step}
                onClick={() => {
                  setStage(idx);
                  setIsPlaying(false);
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  stage === idx ? 'w-7 bg-rose-500 shadow-md shadow-rose-500/50' : 'w-2 bg-stone-700 hover:bg-stone-500'
                }`}
                title={`الانتقال إلى: ${s.title}`}
              />
            ))}
          </div>
        </div>

        {/* STEP DESCRIPTION & ACTION CARD (Cols 6-12) */}
        <div className="lg:col-span-7 space-y-3.5 text-right">
          
          {/* Progress Bar Header */}
          <div className="bg-[#1c040b]/80 p-3 sm:p-3.5 rounded-2xl border border-rose-500/20 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-350 font-bold">مستوى إنجاز الصيانة والبرمجة:</span>
              <span className={`font-black font-mono text-xs ${current.accentColor}`}>
                {current.percentage}%
              </span>
            </div>
            
            <div className="w-full bg-stone-900 rounded-full h-2.5 p-0.5 border border-white/5 overflow-hidden">
              <div 
                className="h-full rounded-full bg-gradient-to-l from-rose-500 via-amber-500 to-emerald-400 transition-all duration-700 shadow-lg shadow-rose-500/30"
                style={{ width: `${current.percentage}%` }}
              />
            </div>

            <p className="text-[10px] text-rose-300 font-bold flex items-center gap-1 pt-0.5">
              <Sparkles size={11} className="text-amber-400" />
              <span>{current.statusText}</span>
            </p>
          </div>

          {/* Current Step Detailed Card */}
          <div className="bg-[#1f050d]/90 p-3.5 sm:p-4 rounded-2xl border border-rose-500/25 space-y-2.5 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${current.badgeColor}`}>
                {current.badge}
              </span>
              <span className="text-[11px] font-mono text-stone-400 font-bold">
                المرحلة {stage + 1} من 5
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-white leading-tight">
              {current.title}
            </h3>

            <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed font-semibold">
              {current.description}
            </p>

            {/* Stage Selector Buttons Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1">
              {stagesData.map((item, idx) => (
                <button
                  key={item.step}
                  onClick={() => {
                    setStage(idx);
                    setIsPlaying(false);
                  }}
                  className={`p-1.5 rounded-lg text-center text-[10px] font-black transition-all cursor-pointer border ${
                    stage === idx 
                      ? 'bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-600/30 scale-102' 
                      : 'bg-rose-950/40 text-stone-300 border-white/5 hover:bg-rose-900/40 hover:text-white'
                  }`}
                >
                  <span className="block">{item.step}. {item.title.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Service Request Buttons */}
          <div className="pt-1 flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => navigateTo('category', 'phone_maintenance')}
              className="flex-1 px-3.5 py-2.5 bg-gradient-to-l from-rose-600 via-rose-700 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black text-xs rounded-xl transition-all shadow-xl shadow-rose-900/30 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Wrench size={14} />
              <span>طلب صيانة وتبديل شاشة 🛠️</span>
              <ChevronLeft size={14} />
            </button>

            <button
              onClick={() => navigateTo('category', 'phone_software')}
              className="flex-1 px-3.5 py-2.5 bg-[#2a0711] hover:bg-[#3d0a18] border border-rose-500/30 text-rose-200 hover:text-white font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Cpu size={14} />
              <span>طلب برمجة وسوفتوير ⚡</span>
              <ChevronLeft size={14} />
            </button>

            <button
              onClick={() => navigateTo('category', 'currency')}
              className="px-3.5 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              title="شحن العملات الرقمية والكريبتو"
            >
              <span>العملات الرقمية 🪙</span>
            </button>
          </div>

        </div>

      </div>
    </section>
  );
});
