/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Send, 
  MessageCircle, 
  Instagram, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Sparkles, 
  ArrowLeft,
  Share2,
  Globe,
  Youtube
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ContactUs: React.FC = () => {
  const { footerConfig, navigateTo } = useStore();

  const getChannelIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Send': return <Send className="w-6 h-6" />;
      case 'MessageCircle': return <MessageCircle className="w-6 h-6" />;
      case 'Instagram': return <Instagram className="w-6 h-6" />;
      case 'Phone': return <Phone className="w-6 h-6" />;
      case 'Youtube': return <Youtube className="w-6 h-6" />;
      case 'Globe': return <Globe className="w-6 h-6" />;
      default: return <Share2 className="w-6 h-6" />;
    }
  };

  const coreChannels = [
    {
      name: 'قناة التليجرام الرسمية 📢',
      desc: footerConfig.telegramDesc || 'قناتنا الرسمية لنشر العروض الحصرية، الخصومات الكبرى، شدات وتوزيع الهدايا اليومية.',
      link: footerConfig.telegramLink || 'https://t.me/newphone_iq',
      icon: <Send className="w-6 h-6" />,
      color: 'from-sky-500 to-blue-600',
      tag: footerConfig.telegramTag || '@newphone_iq',
      actionText: footerConfig.telegramActionText || 'اشترك بالقناة الرسمية '
    },
    {
      name: 'الدعم الفني والتحقق بالواتساب 💬',
      desc: footerConfig.whatsappDesc || 'فريق خدمة عملاء متكامل متصل على مدار الساعة للرد على استفساراتكم وحل مشاكل التسليم.',
      link: footerConfig.whatsappLink || 'https://wa.me/9647700000000',
      icon: <MessageCircle className="w-6 h-6" />,
      color: 'from-emerald-500 to-green-600',
      tag: footerConfig.whatsappTag || '+964 770 000 0000',
      actionText: footerConfig.whatsappActionText || 'تحدث معنا على الواتساب'
    },
    {
      name: 'حساب الإنستغرام الرسمي 📸',
      desc: footerConfig.instagramDesc || 'تغطيات حية، قصص الفائزين، منشورات المسابقات الأسبوعية، وفيديوهات شرح التحديثات.',
      link: footerConfig.instagramLink || 'https://instagram.com/newphone_iq',
      icon: <Instagram className="w-6 h-6" />,
      color: 'from-pink-500 via-red-500 to-yellow-500',
      tag: footerConfig.instagramTag || '@newphone_iq',
      actionText: footerConfig.instagramActionText || 'تابعنا على إنستغرام'
    },
    {
      name: 'الدعم الهاتفي والمبيعات 📞',
      desc: footerConfig.phoneDesc || 'تواصل مباشر مع وكلاء مبيعات نيو فون المسجلين للاستفسار عن صفقات التجزئة والجملة.',
      link: footerConfig.phoneLink ? (footerConfig.phoneLink.startsWith('tel:') ? footerConfig.phoneLink : `tel:${footerConfig.phoneLink}`) : 'tel:+9647700000000',
      icon: <Phone className="w-6 h-6" />,
      color: 'from-amber-500 to-yellow-500',
      tag: footerConfig.phoneTag || footerConfig.phone || '+964 770 000 0000',
      actionText: footerConfig.phoneActionText || 'اتصال مباشر فوري'
    }
  ];

  const customChannels = (footerConfig.customContactChannels || [])
    .filter(c => c.enabled !== false)
    .map(c => ({
      name: c.name,
      desc: c.desc,
      link: c.link,
      icon: getChannelIcon(c.icon),
      color: c.color || 'from-purple-500 to-indigo-600',
      tag: c.tag,
      actionText: c.actionText || 'زيارة البرنامج'
    }));

  const socialChannels = [...coreChannels, ...customChannels];

  return (
    <div id="contact-us-page" className="space-y-2 sm:space-y-4 text-right font-sans animate-fade-in pb-6" dir="rtl">
      
      {/* Intro Header Section */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-3xl border border-rose-900/30 bg-gradient-to-l from-[#2d0510]/80 via-[#1c030a]/95 to-[#120106]/90 p-2 sm:p-5 shadow-2xl">
        <div className="absolute top-0 left-0 w-28 h-28 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-28 h-28 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 sm:gap-3.5 relative z-10">
          <div>
            <h2 className="text-sm sm:text-xl font-black text-amber-500 flex items-center gap-1.5">
              <span>{footerConfig.contactTitle || 'تواصل معنا - صفحات نيو فون الرسمية 📞'}</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 max-w-2xl leading-relaxed whitespace-pre-line">
              {footerConfig.contactDesc || 'يسعدنا دائماً تواصلكم معنا! نوظف في نيو فون فريقاً احترافياً متكاملاً للإجابة المباشرة والتحقق الفوري من جميع استفسارات العملاء على مدار الـ 24 ساعة عبر المنصات الرسمية المعتمدة أدناه.'}
            </p>
          </div>
          <button
            onClick={() => navigateTo('home')}
            className="h-8 sm:h-9 flex items-center gap-1.5 px-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer self-end md:self-auto justify-center"
          >
            <span>العودة للرئيسية</span>
            <ArrowLeft size={12} />
          </button>
        </div>
      </div>

      {/* Social Platforms Cards Grid */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        {socialChannels.map((channel, idx) => (
          <div 
            key={idx}
            className="group relative overflow-hidden rounded-xl sm:rounded-3xl border border-white/8 bg-[#090e2d]/45 hover:border-amber-400/30 transition-all duration-300 flex flex-col justify-between min-h-[120px] sm:min-h-[150px] p-2 sm:p-5"
          >
            {/* Ambient gradients */}
            <div className={`absolute -top-10 -left-10 w-24 h-24 rounded-full bg-gradient-to-tr ${channel.color} opacity-10 blur-2xl group-hover:opacity-20 transition-all duration-300`} />
            
            <div className="space-y-1.5 sm:space-y-2 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5">
                <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-l ${channel.color} p-1.5 sm:p-2 text-slate-950 flex items-center justify-center shadow-lg shrink-0`}>
                  {channel.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-[11px] sm:text-sm text-white leading-tight line-clamp-2">{channel.name}</h3>
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded mt-0.5 inline-block select-all truncate max-w-full">
                    {channel.tag}
                  </span>
                </div>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed font-medium line-clamp-2 sm:line-clamp-none">
                {channel.desc}
              </p>
            </div>

            <div className="pt-2 relative z-10">
              <a
                href={channel.link}
                target="_blank"
                rel="noreferrer"
                className={`w-full h-8 sm:h-9 px-2 text-center flex items-center justify-center gap-1 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black transition-all text-slate-950 bg-gradient-to-l ${channel.color} hover:brightness-110 active:scale-[0.98] shadow-lg shadow-black/35`}
              >
                <span className="truncate">{channel.actionText}</span>
                <Share2 size={11} className="shrink-0" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Formal Information Card Section */}
      <div className="bg-[#05091e]/40 border border-white/6 rounded-xl sm:rounded-3xl p-2 sm:p-5 space-y-2 sm:space-y-4">
        <h3 className="text-xs sm:text-sm font-black text-slate-200 border-r-4 border-amber-500 pr-2 pb-0.5">
          معلومات الاتصال الموثوقة والموقع الجغرافي 📱
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4 text-[10px] sm:text-xs text-slate-300">
          <div className="space-y-1 bg-black/15 p-2 sm:p-3.5 rounded-xl border border-white/4">
            <div className="flex items-center gap-1.5 text-amber-500 font-extrabold">
              <MapPin size={13} />
              <span>المقر والموقع الجغرافي</span>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium whitespace-pre-line">
              {footerConfig.address || 'العراق - بغداد / شارع فلسطين - الفرع المقابل لشركة الاتصالات'}
            </p>
          </div>

          <div className="space-y-1 bg-black/15 p-2 sm:p-3.5 rounded-xl border border-white/4">
            <div className="flex items-center gap-1.5 text-amber-500 font-extrabold">
              <Clock size={13} />
              <span>أوقات وساعات العمل والرد</span>
            </div>
            {footerConfig.workHoursDesc ? (
              <p className="text-slate-400 leading-relaxed font-medium whitespace-pre-line">
                {footerConfig.workHoursDesc}
              </p>
            ) : (
              <p className="text-slate-400 leading-relaxed font-medium">
                الرد التلقائي للشحن: يعمل <span className="text-emerald-400 font-bold">24 ساعة / 7 أيام</span>.<br />
                فحص المعطيات والدعم الفني: من <span className="font-bold">9:00 صباحاً</span> إلى <span className="font-bold">2:00 بعد منتصف الليل</span>.
              </p>
            )}
          </div>

          <div className="col-span-2 md:col-span-1 space-y-1 bg-black/15 p-2 sm:p-3.5 rounded-xl border border-white/4">
            <div className="flex items-center gap-1.5 text-amber-500 font-extrabold">
              <Mail size={13} />
              <span>البريد الإلكتروني المباشر</span>
            </div>
            <p className="text-slate-400 leading-relaxed font-mono">
              {footerConfig.email || 'support@newphone.com'}
            </p>
          </div>
        </div>

        <div className="p-2 sm:p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/10 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-right">
            <Sparkles size={15} className="text-amber-500 shrink-0" />
            <p className="text-[11px] sm:text-xs text-amber-500 font-black leading-snug">
              {footerConfig.securityNotice || 'ملاحظة أمنية: لا تقدم معلومات حساباتك الشخصية أو كلمات المرور لأي شخص يدعي أنه ممثل لمتجرنا.'}
            </p>
          </div>
          <p className="text-[10px] text-slate-500 font-bold shrink-0">
            الصفحات الرسمية موثقة وآمنة 100% للشحن الإلكتروني.
          </p>
        </div>
      </div>

    </div>
  );
};
