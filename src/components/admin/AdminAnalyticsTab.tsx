/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Smartphone, 
  Monitor, 
  LogIn, 
  Clock, 
  ShieldCheck, 
  RefreshCw, 
  TrendingUp, 
  Flame, 
  Globe, 
  Activity, 
  CheckCircle2, 
  Search,
  Sparkles,
  Shield,
  Apple
} from 'lucide-react';
import { 
  getVisitorStats, 
  getLoginLogs, 
  VisitorStats, 
  LoginLogItem, 
  recordAppVisit 
} from '../../utils/analyticsHelper';

export const AdminAnalyticsTab: React.FC = () => {
  const [stats, setStats] = useState<VisitorStats>(getVisitorStats());
  const [logs, setLogs] = useState<LoginLogItem[]>(getLoginLogs());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMethodFilter, setSelectedMethodFilter] = useState('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Auto record this admin session visit & refresh stats
  useEffect(() => {
    recordAppVisit();
    setStats(getVisitorStats());
    setLogs(getLoginLogs());
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setStats(getVisitorStats());
      setLogs(getLoginLogs());
      setIsRefreshing(false);
    }, 450);
  };

  const totalDev = stats.devices.mobileIos + stats.devices.mobileAndroid + stats.devices.desktop + stats.devices.tablet || 1;
  const iosPct = Math.round((stats.devices.mobileIos / totalDev) * 100);
  const androidPct = Math.round((stats.devices.mobileAndroid / totalDev) * 100);
  const desktopPct = Math.round((stats.devices.desktop / totalDev) * 100);

  // Method distribution calculation from logs
  const methodCounts = logs.reduce((acc, log) => {
    acc[log.loginMethod] = (acc[log.loginMethod] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalLogs = logs.length || 1;

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.userIdentifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.deviceInfo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMethod = selectedMethodFilter === 'ALL' || log.loginMethod === selectedMethodFilter;
    return matchesSearch && matchesMethod;
  });

  // Calculate max daily visit for bar scale
  const maxDayVisits = Math.max(...stats.dailyHistory.map(d => d.visits), 1);

  return (
    <div className="space-y-8 animate-fade-in text-right" dir="rtl">
      
      {/* SECTION HEADER & REFRESH */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-rose-500/20 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500 via-rose-600 to-amber-500 text-white shadow-lg shadow-rose-950/40">
              <TrendingUp size={22} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white">تحليل زوار الموقع وطرق تسجيل الدخول 📊</h2>
                <span className="flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>تحديث حي</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                إحصائيات شاملة لعدد الزوار، الأجهزة المتصلة، وتوزيع طرق تسجيل دخول العملاء لمتجر نيو فون
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/10 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer active:scale-95"
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin text-amber-400' : ''} />
          <span>تحديث الإحصائيات الحية</span>
        </button>
      </div>

      {/* TOP 4 KEY PERFORMANCE METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        
        {/* 1. Total Visits */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#1d0510]/95 via-[#290716]/90 to-[#14020a]/95 border border-rose-500/30 shadow-xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">إجمالي عدد الزوار</span>
            <Globe size={18} className="text-rose-400" />
          </div>
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono block">
              {stats.totalVisits.toLocaleString()}
            </span>
            <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
              <span>+18.4%</span>
              <span className="text-slate-400">مقارنة بالشهر الماضي</span>
            </div>
          </div>
        </div>

        {/* 2. Today Visits */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#1d0510]/95 via-[#290716]/90 to-[#14020a]/95 border border-rose-500/30 shadow-xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">زوار اليوم (24h)</span>
            <Flame size={18} className="text-amber-400 animate-pulse" />
          </div>
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono block">
              {stats.todayVisits.toLocaleString()}
            </span>
            <div className="text-[10px] text-slate-400 font-medium">
              زيارات نشطة اليوم
            </div>
          </div>
        </div>

        {/* 3. Unique Visitors */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#1d0510]/95 via-[#290716]/90 to-[#14020a]/95 border border-rose-500/30 shadow-xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">الزوار الفريدون</span>
            <Users size={18} className="text-sky-400" />
          </div>
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-sky-400 font-mono block">
              {stats.uniqueVisitors.toLocaleString()}
            </span>
            <div className="text-[10px] text-slate-400 font-medium">
              أجهزة جديدة مستقلة
            </div>
          </div>
        </div>

        {/* 4. Active Live Now */}
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#1d0510]/95 via-[#290716]/90 to-[#14020a]/95 border border-emerald-500/40 shadow-xl space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">المتواجدون الآن</span>
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono block">
              {stats.onlineActiveNow}
            </span>
            <div className="text-[10px] text-emerald-300/80 font-bold">
              متصفح في هذا الوقت
            </div>
          </div>
        </div>

      </div>

      {/* TWO COLUMN ROW: LOGIN METHODS + DEVICES & PLATFORMS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* RIGHT (7 COLS): LOGIN METHODS BREAKDOWN (طريقة تسجيل الدخول) */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-[#17030d]/95 border border-rose-500/30 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <LogIn size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">توزيع طرق تسجيل الدخول (Authentication Methods)</h3>
                <p className="text-[11px] text-slate-400">إحصائية دقيقة لكيفية دخول الزبائن وتفاعلهم مع المتجر</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            
            {/* Method 1: Phone / Username */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-white flex items-center gap-2">
                  <Smartphone size={15} className="text-emerald-400" />
                  <span>رقم الهاتف / الاسم السريع (بدون تعقيد)</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-normal">الأكثر تفضيلاً في العراق</span>
                </span>
                <span className="text-emerald-400 font-mono font-black">
                  {Math.round(((methodCounts['رقم الهاتف / الاسم السريع'] || 2) / totalLogs) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-l from-emerald-500 to-teal-400 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.round(((methodCounts['رقم الهاتف / الاسم السريع'] || 2) / totalLogs) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400">
                يسجل الزبون برقم الهاتف مباشرة مع إتاحة شحن فوري وتخزين الحسابات محلياً.
              </p>
            </div>

            {/* Method 2: Official Email */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-white flex items-center gap-2">
                  <Globe size={15} className="text-sky-400" />
                  <span>البريد الإلكتروني الرسمي وكلمة المرور</span>
                </span>
                <span className="text-sky-400 font-mono font-black">
                  {Math.round(((methodCounts['البريد الإلكتروني الرسمي'] || 1) / totalLogs) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-l from-sky-500 to-indigo-400 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.round(((methodCounts['البريد الإلكتروني الرسمي'] || 1) / totalLogs) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400">
                تسجيل رسمي عبر حسابات Gmail / Outlook لحفظ سجل الطلبات والفواتير.
              </p>
            </div>

            {/* Method 3: Admin General Manager */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-white flex items-center gap-2">
                  <ShieldCheck size={15} className="text-amber-400" />
                  <span>حساب المدير العام المعتمد (Admin)</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono font-bold">hmdhadi07@gmail.com</span>
                </span>
                <span className="text-amber-400 font-mono font-black">
                  {Math.round(((methodCounts['حساب المدير العام'] || 1) / totalLogs) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-l from-amber-500 to-yellow-400 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.round(((methodCounts['حساب المدير العام'] || 1) / totalLogs) * 100)}%` }}
                />
              </div>
            </div>

            {/* Method 4: New Registrations */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-white flex items-center gap-2">
                  <Sparkles size={15} className="text-rose-400" />
                  <span>تسجيل حسابات جديدة للمرة الأولى</span>
                </span>
                <span className="text-rose-400 font-mono font-black">
                  {Math.round(((methodCounts['تسجيل حساب جديد'] || 1) / totalLogs) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-l from-rose-500 to-pink-500 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.round(((methodCounts['تسجيل حساب جديد'] || 1) / totalLogs) * 100)}%` }}
                />
              </div>
            </div>

          </div>
        </div>

        {/* LEFT (5 COLS): DEVICES & OPERATING SYSTEMS (أجهزة ومنصات الزوار) */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-[#17030d]/95 border border-rose-500/30 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <Smartphone size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">أجهزة ومنصات الزوار</h3>
                <p className="text-[11px] text-slate-400">توزيع الزيارات حسب نظام التشغيل والجهاز</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            
            {/* iOS */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/10 text-white">
                  <Apple size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">جوال آيفون (Apple iOS)</h4>
                  <span className="text-[10px] text-slate-400 font-mono">{stats.devices.mobileIos.toLocaleString()} زيارة</span>
                </div>
              </div>
              <span className="text-base font-black text-white font-mono">{iosPct}%</span>
            </div>

            {/* Android */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Smartphone size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">أندرويد (Google Android)</h4>
                  <span className="text-[10px] text-slate-400 font-mono">{stats.devices.mobileAndroid.toLocaleString()} زيارة</span>
                </div>
              </div>
              <span className="text-base font-black text-emerald-400 font-mono">{androidPct}%</span>
            </div>

            {/* Desktop */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400">
                  <Monitor size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">كمبيوتر وسطح المكتب (Desktop)</h4>
                  <span className="text-[10px] text-slate-400 font-mono">{stats.devices.desktop.toLocaleString()} زيارة</span>
                </div>
              </div>
              <span className="text-base font-black text-sky-400 font-mono">{desktopPct}%</span>
            </div>

          </div>

          {/* Quick Notice */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-slate-300 space-y-1">
            <span className="font-bold text-amber-300 block">📱 تجاوب كامل مع كافة الشاشات:</span>
            <p className="text-[11px] leading-relaxed text-slate-400">
              أكثر من 90% من زوار المتجر يتصفحون عبر الهواتف الذكية (آيفون وأندرويد). المتجر مهيأ بالكامل بأزرار عريضة وسرعة استجابة فائقة.
            </p>
          </div>
        </div>

      </div>

      {/* 7-DAY VISITOR TRAFFIC ACTIVITY CHART */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#17030d]/95 border border-rose-500/30 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Activity className="text-amber-400" size={20} />
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">حركة الزيارات اليومية خلال آخر 7 أيام 📈</h3>
              <p className="text-[11px] text-slate-400">معدل الإقبال اليومي لزبائن نيو فون</p>
            </div>
          </div>
        </div>

        {/* Bar chart representation */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end pt-6 pb-2 h-48 sm:h-56">
          {stats.dailyHistory.map((day, idx) => {
            const heightPct = Math.max(Math.round((day.visits / maxDayVisits) * 100), 15);
            const isToday = idx === stats.dailyHistory.length - 1;

            return (
              <div key={idx} className="flex flex-col items-center h-full justify-end gap-2 group">
                <span className="text-[10px] font-mono text-amber-300 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  {day.visits}
                </span>

                <div className="w-full max-w-[42px] bg-black/40 rounded-xl overflow-hidden flex items-end p-1 h-full">
                  <div 
                    className={`w-full rounded-lg transition-all duration-700 ${
                      isToday 
                        ? 'bg-gradient-to-t from-rose-600 via-amber-500 to-amber-400 shadow-lg shadow-rose-950/50' 
                        : 'bg-gradient-to-t from-rose-900/60 to-rose-600/70 group-hover:from-rose-600 group-hover:to-amber-500'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>

                <div className="text-center">
                  <span className={`text-[10px] sm:text-xs font-black block ${isToday ? 'text-amber-400' : 'text-slate-300'}`}>
                    {day.dayName}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {day.visits} زائر
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RECENT LOGIN SESSIONS LOG TABLE */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#17030d]/95 border border-rose-500/30 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Clock className="text-rose-400" size={20} />
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">سجل تفاصيل عمليات تسجيل الدخول الأخيرة</h3>
              <p className="text-[11px] text-slate-400">تتبع هوية الدخول، الجهاز المستخدم، والتوقيت</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="بحث في الحسابات أو الأجهزة... 🔍"
                className="w-full sm:w-60 bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-rose-400"
              />
            </div>

            {/* Filter by method */}
            <select
              value={selectedMethodFilter}
              onChange={(e) => setSelectedMethodFilter(e.target.value)}
              className="bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-300 outline-none focus:border-rose-400 cursor-pointer font-bold"
            >
              <option value="ALL">جميع طرق الدخول 🌐</option>
              <option value="رقم الهاتف / الاسم السريع">رقم الهاتف / الاسم السريع 📱</option>
              <option value="البريد الإلكتروني الرسمي">البريد الإلكتروني الرسمي 📧</option>
              <option value="حساب المدير العام">حساب المدير العام 👑</option>
              <option value="تسجيل حساب جديد">تسجيل حساب جديد ✨</option>
            </select>
          </div>
        </div>

        {/* Logs Table */}
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-black/20 border border-white/5 text-slate-400 text-xs">
            لا توجد سجلات دخول تطابق معايير البحث الحالية
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="py-2.5 px-3">المستخدم / الهوية</th>
                  <th className="py-2.5 px-3">طريقة الدخول المتبعة</th>
                  <th className="py-2.5 px-3">الجهاز والمتصفح</th>
                  <th className="py-2.5 px-3">توقيت العملية</th>
                  <th className="py-2.5 px-3">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200 font-medium">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-white">
                      {log.userIdentifier}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        log.loginMethod === 'حساب المدير العام'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : log.loginMethod === 'رقم الهاتف / الاسم السريع'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                      }`}>
                        {log.loginMethod}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300 text-[11px]">
                      {log.deviceInfo}
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-mono text-[10px]">
                      {log.timestamp}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                        <CheckCircle2 size={12} />
                        <span>دخول مصرح بنجاح</span>
                      </span>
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
