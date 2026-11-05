/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Gift, 
  Ticket, 
  Copy, 
  Dice5, 
  AlertCircle,
  Clock,
  CheckCircle2,
  HelpCircle,
  RotateCw
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { WheelSegment } from '../../types';

export const AdminLuckyWheelManagement: React.FC<{
  showToast: (msg: string) => void;
}> = ({ showToast }) => {
  const { 
    wheelSegments, 
    wheelCodes, 
    usedWheelCodes, 
    addWheelSegment, 
    editWheelSegment, 
    deleteWheelSegment, 
    addWheelCode, 
    deleteWheelCode,
    clearUsedWheelCodes,
    navigateTo 
  } = useStore();

  // Add / Edit Segment State
  const [editingSegmentId, setEditingSegmentId] = useState<number | null>(null);
  const [segmentLabel, setSegmentLabel] = useState('');
  const [segmentIcon, setSegmentIcon] = useState('🎁');
  const [segmentColor, setSegmentColor] = useState('#831843');
  const [segmentTextColor, setSegmentTextColor] = useState('#fbcfe8');
  const [segmentIsHardLuck, setSegmentIsHardLuck] = useState(false);

  // New Code Form State
  const [newCodeStr, setNewCodeStr] = useState('');
  const [newCodeNote, setNewCodeNote] = useState('');
  const [newCodeTargetSegment, setNewCodeTargetSegment] = useState<number>(-1);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [codeFormError, setCodeFormError] = useState<string | null>(null);

  // Filter for Used Codes
  const [usedSearchTerm, setUsedSearchTerm] = useState('');

  // Pre-configured popular color presets for gifts
  const COLOR_PRESETS = [
    { bg: '#831843', text: '#fbcfe8', name: 'وردي داكن' },
    { bg: '#78350f', text: '#fde68a', name: 'ذهبي عنبري' },
    { bg: '#064e3b', text: '#a7f3d0', name: 'زمردي أخضر' },
    { bg: '#701a75', text: '#f5d0fe', name: 'بنفسجي ملكي' },
    { bg: '#1e3a5f', text: '#bae6fd', name: 'أزرق كحلي' },
    { bg: '#451a03', text: '#fed7aa', name: 'نحاسي دافئ' },
    { bg: '#854d0e', text: '#fef08a', name: 'أصفر لامع' },
    { bg: '#1f1322', text: '#f43f5e', name: 'داكن حظ أوفر' },
    { bg: '#0f172a', text: '#94a3b8', name: 'رمادي ليلي' }
  ];

  // EMOJI PRESETS
  const EMOJI_PRESETS = ['🎁', '🎧', '⚡', '🛡️', '🔋', '☕', '💫', '🪙', '🎮', '📱', '🔧', '⭐', '😢'];

  // Handle Edit Segment Click
  const handleStartEditSegment = (seg: WheelSegment) => {
    setEditingSegmentId(seg.id);
    setSegmentLabel(seg.label);
    setSegmentIcon(seg.icon);
    setSegmentColor(seg.color);
    setSegmentTextColor(seg.textColor);
    setSegmentIsHardLuck(seg.isHardLuck || false);
  };

  const handleCancelSegmentEdit = () => {
    setEditingSegmentId(null);
    setSegmentLabel('');
    setSegmentIcon('🎁');
    setSegmentColor('#831843');
    setSegmentTextColor('#fbcfe8');
    setSegmentIsHardLuck(false);
  };

  const handleSaveSegment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!segmentLabel.trim()) {
      showToast('⚠️ يرجى كتابة اسم الهدية أو الخانة أولاً');
      return;
    }

    if (editingSegmentId !== null) {
      const ok = await editWheelSegment(editingSegmentId, {
        label: segmentLabel.trim(),
        icon: segmentIcon.trim() || '🎁',
        color: segmentColor,
        textColor: segmentTextColor,
        isHardLuck: segmentIsHardLuck
      });
      if (ok) {
        showToast('تم تعديل الهدية بالعجلة بنجاح! ✨');
        handleCancelSegmentEdit();
      }
    } else {
      const ok = await addWheelSegment({
        label: segmentLabel.trim(),
        icon: segmentIcon.trim() || '🎁',
        color: segmentColor,
        textColor: segmentTextColor,
        isHardLuck: segmentIsHardLuck
      });
      if (ok) {
        showToast('تمت إضافة هدية جديدة للعجلة بنجاح! 🎁');
        handleCancelSegmentEdit();
      }
    }
  };

  const handleDeleteSegment = async (id: number, label: string) => {
    if (wheelSegments.length <= 2) {
      showToast('⚠️ لا يمكن حذف الهدية. يجب أن تحتوي العجلة على خانتين على الأقل!');
      return;
    }
    if (confirm(`هل أنت متأكد من حذف الهدية "${label}" من عجلة الحظ؟`)) {
      const ok = await deleteWheelSegment(id);
      if (ok) {
        showToast(`تم حذف "${label}" من العجلة 🗑️`);
      }
    }
  };

  // Generate random code like NEW-7382
  const handleGenerateRandomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 5; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewCodeStr(`NEW-${rand}`);
    setCodeFormError(null);
  };

  // Submit new code
  const handleAddNewCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeFormError(null);

    const res = await addWheelCode(newCodeStr, newCodeNote, newCodeTargetSegment);
    if (res.success) {
      showToast(res.message);
      setNewCodeStr('');
      setNewCodeNote('');
      setNewCodeTargetSegment(-1);
    } else {
      setCodeFormError(res.message);
    }
  };

  const handleCopyCode = (code: string, id: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedCodeId(id);
      showToast(`تم نسخ الكود: ${code} 📋`);
      setTimeout(() => setCopiedCodeId(null), 2000);
    }
  };

  const filteredUsedCodes = usedWheelCodes.filter(u => 
    u.code.toLowerCase().includes(usedSearchTerm.toLowerCase()) ||
    u.resultLabel.toLowerCase().includes(usedSearchTerm.toLowerCase()) ||
    (u.note && u.note.toLowerCase().includes(usedSearchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-8 animate-fade-in text-right" dir="rtl">
      
      {/* SECTION HEADER & STATS */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-rose-500/20 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 text-white shadow-lg shadow-rose-950/40">
              <Sparkles size={22} className="animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">إدارة عجلة الحظ وكوبونات الصيانة 🎡🎁</h2>
              <p className="text-xs text-slate-300">
                التحكم الكامل بهدايا العجلة، توليد أكواد لزبائن الصيانة، ومتابعة الأكواد المستخدمة فورياً
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => navigateTo('lucky-wheel')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/15 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <span>معاينة وتجربة العجلة الحية 🎯</span>
          </button>
        </div>
      </div>

      {/* QUICK METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-[#14040d]/90 border border-rose-500/25 space-y-1">
          <span className="text-[11px] text-slate-400 font-bold block">إجمالي هدايا وخانات العجلة:</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-400">{wheelSegments.length}</span>
            <span className="text-xs text-rose-300">خانة نشطة</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#14040d]/90 border border-rose-500/25 space-y-1">
          <span className="text-[11px] text-slate-400 font-bold block">الأكواد الجاهزة للاستخدام:</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-400">{wheelCodes.length}</span>
            <span className="text-xs text-emerald-300">كود سحب متاح</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#14040d]/90 border border-rose-500/25 space-y-1">
          <span className="text-[11px] text-slate-400 font-bold block">الأكواد المستخدمة والمُسلَّمة:</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-400">{usedWheelCodes.length}</span>
            <span className="text-xs text-slate-400">سحب منفّذ</span>
          </div>
        </div>
      </div>

      {/* 1. GIFTS / WHEEL SEGMENTS MANAGEMENT */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#18030e]/95 border border-rose-500/30 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Gift className="text-amber-400" size={20} />
            <h3 className="text-base font-black text-white">هدايا وخانات عجلة الحظ الحالية ({wheelSegments.length})</h3>
          </div>
          <span className="text-[11px] text-rose-300/80 font-bold">
            يمكنك إضافة هدايا، تعديل الألوان، أو تحديد خانة حظ أوفر
          </span>
        </div>

        {/* Existing segments grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {wheelSegments.map((seg, idx) => (
            <div 
              key={seg.id}
              className="p-3.5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 relative overflow-hidden"
              style={{
                backgroundColor: seg.color + '33',
                borderColor: seg.color
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl p-1.5 rounded-xl bg-black/40 border border-white/10 shrink-0">
                    {seg.icon}
                  </span>
                  <div>
                    <h4 className="text-xs font-black text-white line-clamp-1">{seg.label}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">الخانة #{idx + 1}</span>
                  </div>
                </div>

                {seg.isHardLuck ? (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                    حظ أوفر 😢
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                    جائزة 🎁
                  </span>
                )}
              </div>

              {/* Color previews */}
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/10">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: seg.color }} />
                  <span className="font-mono text-[9px]">{seg.color}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStartEditSegment(seg)}
                    className="p-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition-colors"
                    title="تعديل"
                  >
                    <Edit3 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSegment(seg.id, seg.label)}
                    className="p-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-colors"
                    title="حذف"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Form: Add or Edit Segment */}
        <form onSubmit={handleSaveSegment} className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h4 className="text-xs sm:text-sm font-black text-amber-300 flex items-center gap-1.5">
              {editingSegmentId !== null ? <Edit3 size={15} /> : <Plus size={15} />}
              <span>{editingSegmentId !== null ? 'تعديل بيانات الهدية المحددة' : 'إضافة هدية جديدة لعجلة الحظ'}</span>
            </h4>
            {editingSegmentId !== null && (
              <button
                type="button"
                onClick={handleCancelSegmentEdit}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <X size={14} />
                <span>إلغاء التعديل</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            
            {/* Label */}
            <div className="sm:col-span-4 space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">اسم الجائزة / الخانة:</label>
              <input
                type="text"
                value={segmentLabel}
                onChange={(e) => setSegmentLabel(e.target.value)}
                placeholder="مثال: كفر حماية سيليكون أصلي"
                className="w-full bg-[#12020a] border border-rose-500/30 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
              />
            </div>

            {/* Icon / Emoji */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">الأيقونة / الإيموجي:</label>
              <input
                type="text"
                value={segmentIcon}
                onChange={(e) => setSegmentIcon(e.target.value)}
                className="w-full bg-[#12020a] border border-rose-500/30 rounded-xl px-3 py-2 text-xs text-white text-center text-lg outline-none focus:border-amber-400 font-bold"
              />
            </div>

            {/* Background Color */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">لون الخلفية:</label>
              <div className="flex items-center gap-1 bg-[#12020a] border border-rose-500/30 rounded-xl p-1">
                <input
                  type="color"
                  value={segmentColor}
                  onChange={(e) => setSegmentColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={segmentColor}
                  onChange={(e) => setSegmentColor(e.target.value)}
                  className="w-full bg-transparent text-[10px] text-white font-mono outline-none"
                />
              </div>
            </div>

            {/* Text Color */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">لون الخط:</label>
              <div className="flex items-center gap-1 bg-[#12020a] border border-rose-500/30 rounded-xl p-1">
                <input
                  type="color"
                  value={segmentTextColor}
                  onChange={(e) => setSegmentTextColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={segmentTextColor}
                  onChange={(e) => setSegmentTextColor(e.target.value)}
                  className="w-full bg-transparent text-[10px] text-white font-mono outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-l from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-slate-950 font-black text-xs shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check size={14} />
                <span>{editingSegmentId !== null ? 'تحديث الهدية' : 'إضافة الهدية'}</span>
              </button>
            </div>
          </div>

          {/* Quick presets & Hard luck toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">إيموجي سريع:</span>
              <div className="flex gap-1 flex-wrap">
                {EMOJI_PRESETS.map((emo, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSegmentIcon(emo)}
                    className="p-1 rounded bg-white/5 hover:bg-white/15 text-sm transition-colors cursor-pointer"
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">ألوان جاهزة:</span>
              <div className="flex gap-1">
                {COLOR_PRESETS.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setSegmentColor(p.bg);
                      setSegmentTextColor(p.text);
                    }}
                    className="w-5 h-5 rounded-full border border-white/20 hover:scale-110 transition-transform"
                    style={{ backgroundColor: p.bg }}
                    title={p.name}
                  />
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={segmentIsHardLuck}
                onChange={(e) => setSegmentIsHardLuck(e.target.checked)}
                className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
              <span className="text-rose-300 font-bold">هذه الخانة تعني "حظ أوفر" (بدون جائزة)</span>
            </label>
          </div>
        </form>
      </div>

      {/* 2. ADD & GENERATE NEW CODES SECTION */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#18030e]/95 border border-rose-500/30 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Ticket className="text-amber-400" size={20} />
            <h3 className="text-base font-black text-white">إضافة وتوليد أكواد سحب جديدة لزبائن الصيانة</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-bold">
            الكود يُستخدم لمرة واحدة فقط ويُطبع أو يُسلَّم للزبون عند إتمام الصيانة
          </span>
        </div>

        {/* Add Code Form */}
        <form onSubmit={handleAddNewCode} className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            
            {/* Code string + Random button */}
            <div className="sm:col-span-4 space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-300">رمز الكود (مثال: NEW2026):</label>
                <button
                  type="button"
                  onClick={handleGenerateRandomCode}
                  className="text-[10px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Dice5 size={12} />
                  <span>توليد تلقائي 🎲</span>
                </button>
              </div>
              <input
                type="text"
                value={newCodeStr}
                onChange={(e) => {
                  setNewCodeStr(e.target.value.toUpperCase());
                  setCodeFormError(null);
                }}
                placeholder="أدخل الكود (مثل: HMD777)"
                className="w-full bg-[#12020a] border border-rose-500/30 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono font-bold tracking-wider text-center"
              />
            </div>

            {/* Note / Customer Info */}
            <div className="sm:col-span-4 space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">ملاحظة / اسم الزبون أو الجهاز:</label>
              <input
                type="text"
                value={newCodeNote}
                onChange={(e) => setNewCodeNote(e.target.value)}
                placeholder="مثال: علي كريم - صيانة شاشة آيفون 13"
                className="w-full bg-[#12020a] border border-rose-500/30 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
              />
            </div>

            {/* Target Prize Binding */}
            <div className="sm:col-span-4 space-y-1">
              <label className="text-[11px] font-bold text-slate-300 block">توجيه الجائزة المحددة (اختياري):</label>
              <select
                value={newCodeTargetSegment}
                onChange={(e) => setNewCodeTargetSegment(Number(e.target.value))}
                className="w-full bg-[#12020a] border border-rose-500/30 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400 cursor-pointer font-bold"
              >
                <option value={-1}>🎲 سحب عشوائي ذكي (من جوائز العجلة)</option>
                {wheelSegments.map((seg) => (
                  <option key={seg.id} value={seg.id}>
                    {seg.icon} {seg.label} {seg.isHardLuck ? '(حظ أوفر)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {codeFormError && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle size={15} />
              <span>{codeFormError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-amber-300/80">
              💡 الكود التجريبي الدائم: <strong className="font-mono text-amber-400">HMD123</strong> فعال دائماً ويقف على حظ أوفر تلقائياً ولا يحتاج إلى إعادة إضافة.
            </span>

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-l from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-950/40 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus size={15} />
              <span>إضافة وتفعيل الكود الآن ✓</span>
            </button>
          </div>
        </form>

        {/* ACTIVE UNUSED CODES LIST */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
              <span>الأكواد النشطة المتاحة للسحب</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                {wheelCodes.length} كود
              </span>
            </h4>
          </div>

          {wheelCodes.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-black/20 border border-white/5 text-slate-400 text-xs">
              لا توجد أكواد نشطة حالياً. قم بتوليد كود من الخانة أعلاه لإعطائه للزبون!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {wheelCodes.map((c) => {
                const targetSeg = c.targetSegmentId !== undefined && c.targetSegmentId >= 0 
                  ? wheelSegments.find(s => s.id === c.targetSegmentId)
                  : null;

                return (
                  <div 
                    key={c.id}
                    className="p-3.5 rounded-2xl bg-black/40 border border-emerald-500/30 space-y-2 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="font-mono font-black text-sm text-emerald-400 tracking-wider block">
                          {c.code}
                        </span>
                        {c.note && (
                          <p className="text-[11px] text-slate-300 line-clamp-1">{c.note}</p>
                        )}
                      </div>

                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold shrink-0">
                        متاح 🟢
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-white/5">
                      <span>{targetSeg ? `الهدية: ${targetSeg.icon} ${targetSeg.label}` : 'سحب عشوائي 🎲'}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(c.code, c.id)}
                          className="p-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          title="نسخ الكود"
                        >
                          {copiedCodeId === c.id ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteWheelCode(c.id)}
                          className="p-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                          title="حذف الكود"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. USED CODES LOG & DISPLAY */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#18030e]/95 border border-rose-500/30 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Clock className="text-rose-400" size={20} />
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>سجل الأكواد المستخدمة وتوزيع الجوائز</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold">
                  {usedWheelCodes.length} سحب
                </span>
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={usedSearchTerm}
              onChange={(e) => setUsedSearchTerm(e.target.value)}
              placeholder="بحث في الأكواد المستخدمة... 🔍"
              className="w-full sm:w-64 bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-rose-400"
            />
            {usedWheelCodes.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('هل أنت متأكد من مسح سجل الأكواد المستخدمة بالكامل؟')) {
                    clearUsedWheelCodes();
                    showToast('تم مسح سجل الأكواد المستخدمة 🧹');
                  }
                }}
                className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold rounded-xl border border-rose-500/30 transition-all shrink-0 cursor-pointer"
              >
                مسح السجل 🗑️
              </button>
            )}
          </div>
        </div>

        {filteredUsedCodes.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-black/20 border border-white/5 text-slate-400 text-xs">
            {usedSearchTerm ? 'لا توجد أكواد مستخدمة تطابق البحث' : 'لم يتم تسجيل استخدام أي أكواد حتى الآن'}
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="py-2.5 px-3">الكود</th>
                  <th className="py-2.5 px-3">النتيجة / الهدية</th>
                  <th className="py-2.5 px-3">الزبون / الملاحظة</th>
                  <th className="py-2.5 px-3">وقت السحب</th>
                  <th className="py-2.5 px-3">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200 font-medium">
                {filteredUsedCodes.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-amber-400">
                      {item.code}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/40 border border-white/10 font-bold text-white">
                        <span>{item.resultIcon || '🎁'}</span>
                        <span>{item.resultLabel}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300 text-[11px]">
                      {item.note || '—'}
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-mono text-[10px]">
                      {item.usedAt}
                    </td>
                    <td className="py-3 px-3">
                      {item.isDemo ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                          تجريبي (HMD123)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold flex items-center gap-1 w-fit">
                          <CheckCircle2 size={10} className="text-rose-400" />
                          <span>مُستخدم لمرة واحدة</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
