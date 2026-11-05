/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  Gift, 
  CornerDownLeft, 
  CheckCircle2, 
  AlertCircle, 
  Smartphone, 
  Wrench, 
  ShieldCheck, 
  Trophy, 
  RotateCw,
  HeartHandshake
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../context/StoreContext';

interface WheelSegment {
  id: number;
  label: string;
  icon: string;
  color: string;
  textColor: string;
  isHardLuck?: boolean;
}

const WHEEL_SEGMENTS: WheelSegment[] = [
  { id: 0, label: 'حظ أوفر', icon: '😢', color: '#1f1322', textColor: '#f43f5e', isHardLuck: true },
  { id: 1, label: 'كفر حماية سيليكون', icon: '🎁', color: '#831843', textColor: '#fbcfe8' },
  { id: 2, label: 'كيبل شحن سريع وكالة', icon: '⚡', color: '#78350f', textColor: '#fde68a' },
  { id: 3, label: 'باغة حماية شاشة نانو', icon: '🛡️', color: '#064e3b', textColor: '#a7f3d0' },
  { id: 4, label: 'خصم 50% تبديل بطارية', icon: '🔋', color: '#701a75', textColor: '#f5d0fe' },
  { id: 5, label: 'سماعة أذن سلكية هدية', icon: '🎧', color: '#1e3a5f', textColor: '#bae6fd' },
  { id: 6, label: 'ضيافة وقهوة نيو فون', icon: '☕', color: '#451a03', textColor: '#fed7aa' },
  { id: 7, label: 'شحن شدات / كوينز هدية', icon: '💫', color: '#854d0e', textColor: '#fef08a' }
];

export const LuckyWheel: React.FC = () => {
  const { navigateTo, wheelSegments, useWheelCode } = useStore();
  
  const [code, setCode] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [resultSegment, setResultSegment] = useState<WheelSegment | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeSegments = wheelSegments && wheelSegments.length > 0 ? wheelSegments : [];
  const totalSegments = activeSegments.length;
  const segmentAngle = totalSegments > 0 ? 360 / totalSegments : 45;

  // Play subtle synthetic Web Audio ticker sound
  const playTickSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // Audio fallback silent
    }
  };

  const handleSpin = () => {
    if (isSpinning) return;

    const trimmedCode = code.trim().toUpperCase();

    if (!trimmedCode) {
      setErrorMessage('⚠️ يرجى إدخال كود السحب أولاً لبدء تدوير العجلة!');
      return;
    }

    setErrorMessage(null);

    // Verify and redeem code via StoreContext
    const spinOutcome = useWheelCode(trimmedCode);
    if (!spinOutcome.success) {
      setErrorMessage(spinOutcome.message || '⚠️ الكود المدخل غير صالح أو تم استخدامه مسبقاً!');
      return;
    }

    const targetSegmentIndex = spinOutcome.targetSegmentIndex;
    const wonSegment = spinOutcome.segment;

    setIsSpinning(true);
    setResultSegment(null);
    setShowResultModal(false);

    // Play periodic ticking sounds
    let ticks = 0;
    const tickInterval = setInterval(() => {
      playTickSound();
      ticks++;
      if (ticks > 25) clearInterval(tickInterval);
    }, 120);

    // Calculate rotation:
    const extraSpins = 360 * 6; // 6 full rotations
    const currentAngleMod = rotation % 360;
    const targetAngle = (targetSegmentIndex * segmentAngle) + (segmentAngle / 2);
    const targetOffset = (360 - targetAngle + 360) % 360;
    const delta = (targetOffset - currentAngleMod + 360) % 360;
    const newRotation = rotation + extraSpins + delta;

    setRotation(newRotation);

    // Spin duration 4.5 seconds
    setTimeout(() => {
      setIsSpinning(false);
      setResultSegment(wonSegment);
      setShowResultModal(true);
    }, 4500);
  };

  return (
    <div id="newphone-lucky-wheel" className="space-y-8 pb-16 text-right animate-fade-in text-slate-100 max-w-5xl mx-auto px-2 sm:px-4" dir="rtl">
      
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 p-4 sm:p-5 rounded-3xl border border-white/5 backdrop-blur-md font-sans">
        <div className="flex items-center gap-3 text-right">
          <div className="p-2.5 w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center shrink-0 shadow-lg shadow-rose-950/50">
            <Sparkles size={24} className="text-white animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-white">عجلة الحظ لزبائن نيو فون 🎡</h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-black">
                سحب فوري 🎁
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-rose-200/80 mt-0.5">
              لكل زبون يصلح جهازه بمركز نيو فون كود سحب خاص لربح جوائز وهدايا فورية
            </p>
          </div>
        </div>
        
        <button
          onClick={() => navigateTo('home')}
          className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-[#05091a] font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 transition-all duration-200 hover:-translate-x-1 active:scale-95"
        >
          <span>الرجوع للرئيسية 📱</span>
          <CornerDownLeft size={14} className="stroke-[3]" />
        </button>
      </div>

      {/* Main Wheel & Code Input Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* RIGHT COLUMN: The Interactive Wheel Stage (7 Cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#1c040d]/90 via-[#260614]/85 to-[#12020a]/95 border-2 border-rose-500/30 shadow-2xl relative overflow-hidden">
          
          {/* Ambient Lighting */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Top Pointer Needle (12 O'Clock) */}
          <div className="relative z-20 flex flex-col items-center -mb-4 drop-shadow-[0_4px_12px_rgba(244,63,94,0.8)]">
            <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[28px] border-t-amber-400" />
            <div className="w-3.5 h-3.5 -mt-2 rounded-full bg-rose-600 border-2 border-white shadow-md animate-pulse" />
          </div>

          {/* The Spinning Wheel Canvas / SVG */}
          <div className="relative w-72 h-72 sm:w-88 sm:h-88 z-10 flex items-center justify-center p-2.5 rounded-full bg-gradient-to-br from-amber-400 via-rose-600 to-amber-600 shadow-[0_0_35px_rgba(244,63,94,0.4)] border-4 border-amber-400/80">
            
            <div 
              className="w-full h-full rounded-full relative overflow-hidden shadow-inner"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning ? 'transform 4.5s cubic-bezier(0.15, 0.95, 0.25, 1)' : 'none'
              }}
            >
              {/* Segments Generator */}
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {activeSegments.map((seg, idx) => {
                  const startAngle = (idx * 360) / totalSegments;
                  const endAngle = ((idx + 1) * 360) / totalSegments;
                  const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
                  const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
                  const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
                  const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);
                  const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`;

                  return (
                    <path
                      key={seg.id}
                      d={pathData}
                      fill={seg.color}
                      stroke="#fbbf24"
                      strokeWidth="0.8"
                    />
                  );
                })}
              </svg>

              {/* Labels & Icons overlay on segments */}
              {activeSegments.map((seg, idx) => {
                const segMidAngle = idx * segmentAngle + segmentAngle / 2;
                return (
                  <div
                    key={seg.id}
                    className="absolute inset-0 flex items-start justify-center pt-2 sm:pt-3 pointer-events-none select-none"
                    style={{
                      transform: `rotate(${segMidAngle}deg)`
                    }}
                  >
                    <div 
                      className="flex flex-col items-center text-center font-black"
                      style={{ color: seg.textColor }}
                    >
                      <span className="text-base sm:text-lg drop-shadow">{seg.icon}</span>
                      <span className="text-[9px] sm:text-[10px] font-black leading-tight max-w-[55px] drop-shadow-md">
                        {seg.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Wheel Center Hub Pin */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-400 via-rose-600 to-amber-500 p-1 shadow-2xl z-30 flex items-center justify-center border-2 border-white">
              <div className="w-full h-full rounded-full bg-[#1b030a] flex flex-col items-center justify-center text-center p-1">
                <Smartphone size={16} className="text-amber-400" />
                <span className="text-[8px] sm:text-[9px] font-black text-rose-200 leading-none mt-0.5">نيو فون</span>
              </div>
            </div>

          </div>

          {/* Quick status under the wheel */}
          <div className="mt-5 text-center">
            <span className="text-xs text-rose-300/80 font-medium">
              {isSpinning ? 'جاري تدوير عجلة الحظ... بالتوفيق! 🤞' : 'أدخل كود الصيانة واضغط على زر التدوير أدناه 👇'}
            </span>
          </div>

        </div>

        {/* LEFT COLUMN: Code Input, Demo Mode Box & Instructions (5 Cols on desktop) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Card: Enter Code & Spin Action */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#1d040e]/90 border border-rose-500/30 shadow-xl space-y-4">
            
            <div className="space-y-1 border-b border-rose-500/20 pb-3">
              <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <Trophy size={18} className="text-amber-400" />
                <span>إدخال كود سحب الصيانة</span>
              </h2>
              <p className="text-[11px] text-slate-300">
                أدخل الكود المطبوع على وصل استلام الصيانة في فرع نيو فون
              </p>
            </div>

            {/* Input & Action */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  كود السحب (يستخدم لمرة واحدة):
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setErrorMessage(null);
                    }}
                    disabled={isSpinning}
                    placeholder="أدخل كود السحب المخصص لك..."
                    className="w-full bg-black/50 border border-rose-500/40 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400 transition-colors font-mono font-bold tracking-wider text-center"
                  />
                  {code && (
                    <button
                      type="button"
                      onClick={() => setCode('')}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs px-2 py-1"
                    >
                      مسح
                    </button>
                  )}
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2 animate-shake">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Spin Button */}
              <button
                onClick={handleSpin}
                disabled={isSpinning}
                className={`w-full py-3.5 px-4 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
                  isSpinning
                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-white/5'
                    : 'bg-gradient-to-l from-rose-600 via-amber-500 to-rose-600 hover:from-rose-500 hover:to-amber-400 text-slate-950 border border-amber-300/40 shadow-rose-950/60 active:scale-95 duration-150'
                }`}
              >
                <RotateCw size={18} className={isSpinning ? 'animate-spin' : ''} />
                <span>{isSpinning ? 'العجلة تدور الآن...' : 'تدوير عجلة الحظ 🎯'}</span>
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* RESULT MODAL DIALOG */}
      <AnimatePresence>
        {showResultModal && resultSegment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              className="max-w-md w-full p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#1d0510] via-[#2a0718] to-[#14020a] border-2 border-rose-500/50 shadow-2xl text-center space-y-5 relative overflow-hidden"
            >
              {/* Top ambient glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-3">
                <div className="w-20 h-20 mx-auto rounded-3xl bg-black/40 border-2 border-amber-400/50 flex items-center justify-center text-4xl shadow-xl">
                  {resultSegment.icon}
                </div>

                {resultSegment.isHardLuck ? (
                  <>
                    <h2 className="text-xl sm:text-2xl font-black text-rose-400">
                      حظ أوفر في المرة القادمة! ❤️
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                      نشكرك جزيلاً لاختيارك مركز <span className="font-black text-amber-400">نيو فون</span> لصيانة الهواتف الذكية. 
                      جهازك تم تصليحه بأعلى دقة وضمان معتمد 📱✨
                    </p>
                    <div className="p-3 rounded-2xl bg-black/40 border border-white/10 text-xs text-rose-200">
                      نتمنى لك حظاً أجمل في زياراتك القادمة ومشاريع صيانتك معنا!
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl sm:text-2xl font-black text-emerald-400">
                      ألف مبروك! لقد فزت بـ:
                    </h2>
                    <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-base font-black text-white">
                      {resultSegment.label} 🎉
                    </div>
                    <p className="text-xs text-slate-300">
                      يرجى إبراز هذا الإشعار أو الكود إلى فني نيو فون لاستلام هديتك فوراً.
                    </p>
                  </>
                )}
              </div>

              <div className="relative z-10 pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowResultModal(false)}
                  className="w-full py-3 rounded-xl bg-gradient-to-l from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black text-xs shadow-lg transition-all active:scale-95 cursor-pointer"
                >
                  إغلاق الإشعار ✓
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
