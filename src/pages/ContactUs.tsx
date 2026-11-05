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
    <div id="contact-us-page" className="space-y-8 text-right font-sans animate-fade-in" dir="rtl">
      
      {/* Intro Header Section */}
      <div className="relative overflow-hidden rounded-3xl border border-rose-900/30 bg-gradient-to-l from-[#2d0510]/80 via-[#1c030a]/95 to-[#120106]/90 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 left-0 w-32 h-32 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-amber-500 flex items-center gap-2.5">
              <span>{footerConfig.contactTitle || 'تواصل معنا - صفحات نيو فون الرسمية 📞'}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-2 max-w-2xl leading-relaxed whitespace-pre-line">
              {footerConfig.contactDesc || 'يسعدنا دائماً تواصلكم معنا! نوظف في نيو فون فريقاً احترافياً متكاملاً للإجابة المباشرة والتحقق الفوري من جميع استفسارات العملاء على مدار الـ 24 ساعة عبر المنصات الرسمية المعتمدة أدناه.'}
            </p>
          </div>
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer self-stretch sm:self-auto justify-center"
          >
            <span>العودة للرئيسية</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </div>

      {/* Social Platforms Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {socialChannels.map((channel, idx) => (
          <div 
            key={idx}
            className="group relative overflow-hidden rounded-3xl border border-white/8 bg-[#090e2d]/45 hover:border-amber-400/30 transition-all duration-300 flex flex-col justify-between min-h-[190px] p-5 sm:p-6"
          >
            {/* Ambient gradients */}
            <div className={`absolute -top-12 -left-12 w-28 h-28 rounded-full bg-gradient-to-tr ${channel.color} opacity-10 blur-2xl group-hover:opacity-20 transition-all duration-300`} />
            
            <div className="space-y-3 relative z-10">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-l ${channel.color} p-2.5 text-slate-950 flex items-center justify-center shadow-lg`}>
                  {channel.icon}
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white">{channel.name}</h3>
                  <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded mt-0.5 inline-block select-all">
                    {channel.tag}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                {channel.desc}
              </p>
            </div>

            <div className="pt-4 relative z-10">
              <a
                href={channel.link}
                target="_blank"
                rel="noreferrer"
                className={`w-full text-center flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-black transition-all text-slate-950 bg-gradient-to-l ${channel.color} hover:brightness-110 active:scale-[0.98] shadow-lg shadow-black/35`}
              >
                <span>{channel.actionText}</span>
                <Share2 size={13} />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Formal Information Card Section */}
      <div className="bg-[#05091e]/40 border border-white/6 rounded-3xl p-6 sm:p-8 space-y-6">
        <h3 className="text-sm font-black text-slate-200 border-r-4 border-amber-500 pr-2 pb-0.5">
          معلومات الاتصال الموثوقة والموقع الجغرافي 📱
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
          <div className="space-y-2 bg-black/15 p-4 rounded-2xl border border-white/4">
            <div className="flex items-center gap-2 text-amber-500 font-extrabold">
              <MapPin size={15} />
              <span>المقر والموقع الجغرافي</span>
            </div>
            <p className="text-slate-400 leading-relaxed font-medium whitespace-pre-line">
              {footerConfig.address || 'العراق - بغداد / شارع فلسطين - الفرع المقابل لشركة الاتصالات'}
            </p>
          </div>

          <div className="space-y-2 bg-black/15 p-4 rounded-2xl border border-white/4">
            <div className="flex items-center gap-2 text-amber-500 font-extrabold">
              <Clock size={15} />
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

          <div className="space-y-2 bg-black/15 p-4 rounded-2xl border border-white/4">
            <div className="flex items-center gap-2 text-amber-500 font-extrabold">
              <Mail size={15} />
              <span>البريد الإلكتروني المباشر</span>
            </div>
            <p className="text-slate-400 leading-relaxed font-mono">
              {footerConfig.email || 'support@newphone.com'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-right">
            <Sparkles size={16} className="text-amber-500 shrink-0" />
            <p className="text-xs text-amber-500 font-black leading-snug">
              {footerConfig.securityNotice || 'ملاحظة أمنية: لا تقدم معلومات حساباتك الشخصية أو كلمات المرور لأي شخص يدعي أنه ممثل لمتجرنا.'}
            </p>
          </div>
          <p className="text-[10px] text-slate-500 font-bold">
            الصفحات الرسمية موثقة وآمنة 100% للشحن الإلكتروني.
          </p>
        </div>
      </div>

    </div>
  );
};
