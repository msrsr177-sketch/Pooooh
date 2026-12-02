/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Coins, 
  Smartphone, 
  Share2, 
  Code2, 
  Megaphone, 
  Palette, 
  ShoppingBag, 
  Tv, 
  Search, 
  Flame, 
  ArrowUpDown,
  CornerDownLeft,
  ArrowUp,
  Upload,
  Check,
  Wrench,
  Cpu,
  Cloud,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Download,
  Unlock,
  RefreshCw,
  Radio,
  Signal,
  ArrowRightLeft,
  BatteryCharging,
  Droplets,
  Camera,
  AlertTriangle,
  User,
  Phone,
  Calendar,
  X,
  MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { SUBCATEGORIES_LABELS } from '../utils/data';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Product } from '../types';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
}

const catLoadedImageCache = new Set<string>();

const LazyImage: React.FC<LazyImageProps> = React.memo(({ src, alt, className }) => {
  const [isLoaded, setIsLoaded] = useState(() => Boolean(src && catLoadedImageCache.has(src)));

  return (
    <div className="relative w-full h-full">
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-[#080d26] pointer-events-none" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        width="400"
        height="300"
        onLoad={() => {
          if (src) catLoadedImageCache.add(src);
          setIsLoaded(true);
        }}
        onError={() => setIsLoaded(true)}
        className={`${className || ''} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-200`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
});

const PhoneSoftwareShowcase: React.FC = () => {
  const softwareServices = [
    {
      id: 'flashing',
      title: 'تفليش رسمي وتحديث السوفتوير',
      subtitle: 'Official Firmware Flashing & OS Updates',
      icon: <Download size={22} className="text-amber-400" />,
      badge: 'أنظمة رسمية 100%',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      description: 'تنزيل وتثبيت أحدث الرومات والأنظمة الرسمية المصنعية لوكالات Apple (iOS)، Samsung (One UI)، Xiaomi (HyperOS)، Honor وRealme.',
      features: [
        'معالجة بطء الجهاز والتهنيج وتوقف البرامج عن العمل',
        'تحديث أمني نظامي لآخر إصدار حماية معتمد من الشركة الأم',
        'إمكانية التحديث الرسمي مع الحفاظ على الصور والبيانات الشخصية متى ما سمحت حالة الجهاز',
        'تثبيت وتحديث حزم خدمات جوجل الرسمية لكافة الهواتف المدعومة'
      ]
    },
    {
      id: 'frp',
      title: 'فك وتخطي حسابات جوجل و FRP وحماية المصنع',
      subtitle: 'Google Account (FRP) & Knox Factory Bypass',
      icon: <Unlock size={22} className="text-rose-400" />,
      badge: 'تخطي فوري آمن',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      description: 'فك قفل التحقق من حساب Google وMI Account بعد الفورمات أو إعادة ضبط المصنع بدون فك براغي الجهاز وبأحدث الثغرات الرسمية.',
      features: [
        'دعم أحدث إصدارات الأندرويد الحديثة (Android 11, 12, 13, 14, 15)',
        'تخطي حسابات شاومي MI Account المقفلة رسمياً ونظامياً',
        'فتح نظامي لا يؤثر على أداء المعالج أو الكاميرات أو الحساسات',
        'استعادة تشغيل الجهاز وإمكانية إضافة بريدك وحسابك الجديد فوراً'
      ]
    },
    {
      id: 'bootloop',
      title: 'إصلاح البوت لوب والتعليق على الشعار',
      subtitle: 'Bootloop Recovery & System Kernel Repair',
      icon: <RefreshCw size={22} className="text-sky-400" />,
      badge: 'إنعاش النظام',
      badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
      description: 'إنعاش هواتف آيفون وسامسونج العالقة على لوجو الشركة أو التي تعيد التشغيل باستمرار تلقائياً دون الدخول إلى الشاشة الرئيسية.',
      features: [
        'معالجة أخطاء وضع الاسترداد (Recovery Mode / Fastboot / DFU Mode)',
        'إصلاح تلف ملفات الإقلاع (Boot Partition) والملفات المتضررة من انقطاع التحديث',
        'محاولة استخراج واستعادة البيانات والملفات العالقة قبل التهيئة',
        'فحص ذاكرة التخزين الداخلية والتأكد من خلوها من الباد سيكتور'
      ]
    },
    {
      id: 'unlock',
      title: 'فك قفل الشبكة الدولي وتفعيل الشريحة',
      subtitle: 'Carrier SIM Unlock & Region Bypass',
      icon: <Radio size={22} className="text-emerald-400" />,
      badge: 'دعم كل الخطوط',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      description: 'فك تشفير شبكات الاتصال المقفلة للأجهزة الواردة من أمريكا وأوروبا والخليج لتشغيل كافة خطوط وشبكات الاتصال العراقية والعالمية.',
      features: [
        'تشغيل خطوط زين، آسيا سيل، وكورك بشكل دائم ومستقر',
        'تفعيل كامل لبيانات الهاتف 4G LTE و5G دون مشاكل انقطاع',
        'إزالة قيود شركات الاتصال الأجنبية (AT&T, T-Mobile, Verizon, Sprint)',
        'تخطي رموز الحماية وشاشات القفل المنسية بالطرق الرسمية'
      ]
    },
    {
      id: 'imei',
      title: 'إصلاح مشاكل السيريال والشبكة المفقودة',
      subtitle: 'IMEI Baseband & Network Signal Recovery',
      icon: <Signal size={22} className="text-purple-400" />,
      badge: 'استعادة الإشارة',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      description: 'حل مشاكل اختفاء الشبكة، أو رسائل "لا توجد خدمة"، أو "مكالمات طوارئ فقط"، أو تلف ملفات البيسباند والمودم (NVRAM/EFS).',
      features: [
        'إعادة بناء وضبط ملفات المودم بعد أخطاء التفليش غير المطابق',
        'استعادة وتثبيت رقم السيريال الأصلي للجهاز المعتمد من الشركة',
        'تثبيت ترددات الاتصال وحل مشكلة ضعف أو تذبذب إشارة الاتصال',
        'معايرة برمجية متقدمة لهوائيات الشبكة والشريحة الإلكترونية eSIM'
      ]
    },
    {
      id: 'data',
      title: 'نقل البيانات والنسخ الاحتياطي الشامل',
      subtitle: 'Safe Data Migration & Encrypted Backup',
      icon: <ArrowRightLeft size={22} className="text-amber-300" />,
      badge: 'خصوصية وأمان 100%',
      badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/30',
      description: 'نقل آمن وشامل لجميع الصور، مقاطع الفيديو، جهات الاتصال، ومحادثات الواتساب بين مختلف الأنظمة والأجهزة بسرعة فائقة.',
      features: [
        'نقل البيانات بين نظامين مختلفين (من Android إلى iPhone والعكس)',
        'نقل محادثات وميديا الواتساب الأصلية بالكامل بدون أي نقص',
        'نسخ احتياطي سحابي ومحلي مشفر مع تسليم النسخة للزبون',
        'التزام أخلاقي ومهني صارم بحماية سرية وخصوصية بيانات الزبائن'
      ]
    }
  ];

  return (
    <div className="space-y-2 sm:space-y-4 text-right animate-fade-in" dir="rtl">
      {/* Intro Hero Card */}
      <div className="p-2 sm:p-5 rounded-xl sm:rounded-3xl bg-gradient-to-br from-[#1d0716]/95 via-[#2b0819]/90 to-[#12020a]/95 border sm:border-2 border-amber-500/30 shadow-2xl relative overflow-hidden space-y-2 sm:space-y-3">
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 sm:gap-3 border-b border-white/10 pb-2 sm:pb-3.5">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-500 via-rose-600 to-amber-600 p-0.5 shadow-xl flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#1b030a] rounded-[10px] sm:rounded-[14px] flex items-center justify-center">
                <Cpu size={18} className="text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)] sm:w-[22px] sm:h-[22px]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm sm:text-xl font-black text-white">دليل خدمات برمجة وسوفتوير الهواتف ⚡</h2>
                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-black">
                  صفحة تعريفية • للقراءة فقط 📖
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">
                جميع حلول الأنظمة الذكية، الرومات الرسمية، فك الحمايات والشبكات بأحدث البوكسات والأدوات البرمجية المعتمدة
              </p>
            </div>
          </div>

          <div className="bg-black/40 border border-amber-500/30 px-2 py-1 sm:px-3 sm:py-1.5 rounded-xl flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-200">حلول نظامية وضمان برمجي معتمد</span>
          </div>
        </div>

        {/* 4 Pillars */}
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-2 pt-0.5">
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">💻</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">رومات رسمية وكالة</span>
            <span className="text-[9px] text-slate-400">تحديثات أصلية مستقرة</span>
          </div>
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">🔓</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">أحدث البوكسات المعتمدة</span>
            <span className="text-[9px] text-slate-400">فك الحمايات بدون فك جهاز</span>
          </div>
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">🔒</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">سرية وخصوصية تامة</span>
            <span className="text-[9px] text-slate-400">حماية مشددة لبيانات الزبون</span>
          </div>
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">⚡</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">سرعة ودقة الإنجاز</span>
            <span className="text-[9px] text-slate-400">فحص فوري وتسليم مباشر</span>
          </div>
        </div>
      </div>

      {/* Services Grid (READ-ONLY, NO PRICES, NO BUTTONS) */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {softwareServices.map((service) => (
          <div 
            key={service.id}
            className="p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#1a040e]/90 via-[#220613]/80 to-[#12020a]/90 border border-rose-900/30 hover:border-amber-500/40 transition-all duration-300 shadow-xl space-y-1.5 sm:space-y-2.5 relative overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-1.5 sm:gap-2.5">
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-black/40 border border-white/10 shrink-0">
                  {service.icon}
                </div>
                <div>
                  <h3 className="text-[11px] sm:text-sm font-black text-white leading-tight">{service.title}</h3>
                  <span className="text-[8px] sm:text-[9px] font-mono text-slate-400 line-clamp-1">{service.subtitle}</span>
                </div>
              </div>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border shrink-0 ${service.badgeColor}`}>
                {service.badge}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              {service.description}
            </p>

            <div className="space-y-1.5 pt-1 border-t border-white/10">
              <span className="text-[11px] font-bold text-amber-400 block">مميزات ونطاق الخدمة:</span>
              <ul className="space-y-1">
                {service.features.map((feat, idx) => (
                  <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5 leading-relaxed">
                    <span className="text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Crucial Instructions & Advice Box for Customers */}
      <div className="p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-[#14020a]/90 border border-amber-500/25 space-y-2 shadow-lg">
        <div className="flex items-center gap-1.5 text-amber-400 font-black text-xs sm:text-sm">
          <AlertTriangle size={15} />
          <span>إرشادات ونصائح هامة للزبائن قبل إجراء عمليات السوفتوير ⚠️</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px] sm:text-[11px] text-slate-300">
          <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="font-bold text-amber-300 block">🔋 شحن البطارية:</span>
            <p>يُفضل أن تكون نسبة شحن الجهاز 50% فما فوق لتجنب انقطاع التيار أثناء تفليش النظام.</p>
          </div>
          <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="font-bold text-amber-300 block">📄 إثبات الملكية:</span>
            <p>في حالات فك الرموز والحسابات، يرجى إحضار كارتون الجهاز أو إثبات الملكية لضمان الأمان والشرعية.</p>
          </div>
          <div className="col-span-2 sm:col-span-1 p-2 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="font-bold text-amber-300 block">🚫 تجنب الفورمات العشوائي:</span>
            <p>تكرار محاولات الفورمات اليدوي في حال وجود حساب Google قد يؤدي لإغلاق الهاتف بشكل أمني مشدد.</p>
          </div>
        </div>
      </div>

      {/* Official Bottom Note (Informational Only) */}
      <div className="p-2 sm:p-3.5 rounded-xl sm:rounded-2xl bg-black/40 border border-white/10 text-center text-[10px] sm:text-xs text-slate-300 space-y-0.5">
        <p className="font-bold text-amber-400">💡 تنويه متجر نيو فون الرسمي:</p>
        <p className="text-[10px] sm:text-[11px] text-slate-400">
          هذه الصفحة مخصصة لعرض وشرح كافة خدمات السوفتوير والبرمجة المتوفرة في مركز نيو فون. يتم تحديد مدة العمل وفحص الجهاز في المحل بحضور الزبون لضمان الشفافية والثقة.
        </p>
      </div>
    </div>
  );
};

const PhoneMaintenanceShowcase: React.FC = () => {
  const maintenanceServices = [
    {
      id: 'screens',
      title: 'تبديل الشاشات الأصلية وكبس الباغات',
      subtitle: 'Original Screens & Glass Refurbishing',
      icon: <Smartphone size={22} className="text-rose-400" />,
      badge: 'دقة ألوان 100% وكالة',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      description: 'تبديل شاشات أصلية وكالة (OLED / Super Retina XDR) مع نقل المعايرة الأصلية وميزة True Tone لضمان استجابة اللمس 120Hz ونفس تباين الألوان.',
      features: [
        'كبس وتبديل الزجاج الخارجي (الباغة) المكسور فقط مع الحفاظ على الشاشة واللمس الأصلي 100%',
        'أجهزة تفريغ هوائي وكبس حراري متطورة تمنع ظهور أي فقاعات أو أتربة',
        'برمجة ونقل سيريال الشاشة القديمة إلى الشاشة الجديدة للحفاظ على خصائص النظام',
        'فحص واختبار كامل لحساسات الضوء ومستشعر التقارب بعد التركيب'
      ]
    },
    {
      id: 'batteries',
      title: 'استبدال البطاريات الأصلية وبرمجة الصحة',
      subtitle: 'Original Battery Replacement & BMS Programming',
      icon: <BatteryCharging size={22} className="text-emerald-400" />,
      badge: 'صحة البطارية 100%',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      description: 'تركيب بطاريات وكالة أصلية ذات خلايا ليثيوم نقية تمنحك الأداء العالي وعمر استخدام طويل الأمد مع أعلى معايير الأمان.',
      features: [
        'لحام ونقل فلاتة البطارية القديمة (BMS) للبطارية الجديدة بدقة مايكرو متناهية',
        'تجنب ظهور رسالة "قطعة غير معروفة" وإظهار نسبة صحة البطارية في الإعدادات بشكل طبيعي',
        'فحص دوائر استهلاك الطاقة للتأكد من عدم وجود تسريب شحن أو استهلاك خفي',
        'استخدام لاصق بطاريات أصلي ومقاوم للحرارة والصدمات لضمان ثباتها'
      ]
    },
    {
      id: 'board',
      title: 'صيانة المذر بورد والإلكترونيات الدقيقة',
      subtitle: 'Motherboard Micro-Soldering & IC Repair',
      icon: <Wrench size={22} className="text-amber-400" />,
      badge: 'فحص مجهري متطور',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      description: 'صيانة وتبديل آيسيات الباور، الشحن (Tristar / Hydra / Tigris)، والواي فاي والشبكة بكاميرات حرارية ومحطات لحام مجهرية دقيقة.',
      features: [
        'كشف الشورت والالتماس الكهربائي وتتبع المسارات المتضررة تحت المجهر الرقمي',
        'حل مشاكل انطفاء الجهاز المفاجئ وهبوط الفولتية أو عدم استجابة زر التشغيل',
        'شبلنة وتركيب الآيسيات بقوالب ليزر احترافية ومواد لحام معتمدة دولياً',
        'صيانة ذواكر التخزين (NAND Flash) وتوسيع الذاكرة للأجهزة المدعومة'
      ]
    },
    {
      id: 'water',
      title: 'إنقاذ وصيانة أجهزة الماء والرطوبة',
      subtitle: 'Ultrasonic Water Damage Recovery',
      icon: <Droplets size={22} className="text-sky-400" />,
      badge: 'غسيل سونيك كيميائي',
      badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
      description: 'إنقاذ الأجهزة التي تعرضت للسقوط بالماء أو السوائل، عبر الغسيل الكيميائي الفوري بمحلول الأيزوبروبيل وأجهزة الموجات فوق الصوتية.',
      features: [
        'إزالة كاملة للأملاح والرواسب المتكلسة قبل أن تتسبب بتآكل وأكسدة خطوط البورد',
        'تجفيف حراري مجهري في بيئة معزولة لمنع الرطوبة تحت الآيسيات المغطاة بالإيبوكسي',
        'عزل وحماية المسارات المكشوفة بدهان UV العازل لتفادي أي التماس مستقبلي',
        'إنقاذ المعالج والذواكر الرئيسية واسترجاع الجهاز للعمل بكفاءته الأصلية'
      ]
    },
    {
      id: 'cameras',
      title: 'تبديل الكاميرات والعدسات والسماعات',
      subtitle: 'Cameras, Audio Modules & Charging Ports',
      icon: <Camera size={22} className="text-pink-400" />,
      badge: 'تصوير وصوت نقي',
      badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
      description: 'تبديل وحدات الكاميرا الأصلية ومعالجة رجفة العدسة (OIS) أو الغباش وضبابية التصوير، مع تصليح كافة المنافذ الصوتية والكهربائية.',
      features: [
        'معالجة اهتزاز الكاميرا ومشاكل التركيز التلقائي وتغيير زجاج العدسات المخدوش',
        'استبدال سماعات المكالمات ومكبرات الصوت السفلية بصوت نقي بدون تشويش',
        'تبديل وتنظيف منافذ الشحن (Type-C / Lightning) المتهالكة مع دعم الشحن السريع',
        'صيانة ميكروفونات تسجيل الصوت ومكالمات الفيديو وإلغاء الضوضاء'
      ]
    },
    {
      id: 'inspection',
      title: 'تشخيص وفحص شامل وضمان معتمد',
      subtitle: 'Comprehensive Hardware Diagnostic & Warranty',
      icon: <CheckCircle2 size={22} className="text-teal-400" />,
      badge: 'ضمان حقيقي معتمد',
      badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
      description: 'فحص إلكتروني دقيق لكافة وظائف الهاتف (الحساسات، الفيس آيدي Face ID، البصمة، استهلاك الطاقة) بأحدث أجهزة القياس والفحص.',
      features: [
        'اختبار توافق القطع وكفاءة الأداء قبل وبعد عملية الصيانة',
        'تسليم الهاتف بعد التأكد من عمل جميع الوظائف بنسبة 100%',
        'ضمان رسمي معتمد على القطع الأصلية وجودة اللحام والتركيب',
        'أمانة متناهية في التعامل مع أجهزة الزبائن والحفاظ على كافة البراغي والصاجات الداخلية'
      ]
    }
  ];

  return (
    <div className="space-y-2 sm:space-y-4 text-right animate-fade-in" dir="rtl">
      {/* Intro Hero Card */}
      <div className="p-2 sm:p-5 rounded-xl sm:rounded-3xl bg-gradient-to-br from-[#1d0716]/95 via-[#2b0819]/90 to-[#12020a]/95 border sm:border-2 border-rose-500/30 shadow-2xl relative overflow-hidden space-y-2 sm:space-y-3">
        <div className="absolute top-0 right-0 w-72 h-72 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 sm:gap-3 border-b border-white/10 pb-2 sm:pb-3.5">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-500 via-amber-500 to-rose-600 p-0.5 shadow-xl flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#1b030a] rounded-[10px] sm:rounded-[14px] flex items-center justify-center">
                <Wrench size={18} className="text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.6)] sm:w-[22px] sm:h-[22px]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm sm:text-xl font-black text-white">دليل خدمات الصيانة المادية وقطع الغيار 🛠️</h2>
                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-black">
                  صفحة تعريفية • للقراءة فقط 📖
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">
                ورشة صيانة متكاملة مجهزة بمجاهر رقمية ومحطات لحام ليزرية لتقديم صيانة احترافية بقطع أصلية وكالة
              </p>
            </div>
          </div>

          <div className="bg-black/40 border border-rose-500/30 px-2 py-1 sm:px-3 sm:py-1.5 rounded-xl flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-200">قطع أصلية وكالة مع ضمان صيانة معتمد</span>
          </div>
        </div>

        {/* 4 Pillars */}
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-2 pt-0.5">
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">🔬</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">ميكروسكوب ولحام دقيق</span>
            <span className="text-[9px] text-slate-400">صيانة مجهرية متناهية الصغر</span>
          </div>
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">📱</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">True Tone وصحة 100%</span>
            <span className="text-[9px] text-slate-400">برمجة الشاشات والبطاريات</span>
          </div>
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">💧</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">غسيل سونيك للرطوبة</span>
            <span className="text-[9px] text-slate-400">إنقاذ الأجهزة الساقطة بالماء</span>
          </div>
          <div className="p-2 rounded-xl bg-black/30 border border-white/10 text-center">
            <span className="text-xs sm:text-sm block mb-0.5">🛡️</span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white block">ضمان حقيقي وثقة</span>
            <span className="text-[9px] text-slate-400">فحص تجريبي أمام الزبون</span>
          </div>
        </div>
      </div>

      {/* Services Grid (READ-ONLY, NO PRICES, NO BUTTONS) */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {maintenanceServices.map((service) => (
          <div 
            key={service.id}
            className="p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#1a040e]/90 via-[#220613]/80 to-[#12020a]/90 border border-rose-900/30 hover:border-rose-500/40 transition-all duration-300 shadow-xl space-y-1.5 sm:space-y-2.5 relative overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-1.5 sm:gap-2.5">
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-black/40 border border-white/10 shrink-0">
                  {service.icon}
                </div>
                <div>
                  <h3 className="text-[11px] sm:text-sm font-black text-white leading-tight">{service.title}</h3>
                  <span className="text-[8px] sm:text-[9px] font-mono text-slate-400 line-clamp-1">{service.subtitle}</span>
                </div>
              </div>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border shrink-0 ${service.badgeColor}`}>
                {service.badge}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              {service.description}
            </p>

            <div className="space-y-1.5 pt-1 border-t border-white/10">
              <span className="text-[11px] font-bold text-rose-400 block">مميزات ونطاق الخدمة:</span>
              <ul className="space-y-1">
                {service.features.map((feat, idx) => (
                  <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5 leading-relaxed">
                    <span className="text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Emergency First Aid Box for Devices */}
      <div className="p-2 sm:p-4 rounded-xl sm:rounded-2xl bg-[#14020a]/90 border border-rose-500/25 space-y-2 shadow-lg">
        <div className="flex items-center gap-1.5 text-rose-400 font-black text-xs sm:text-sm">
          <AlertTriangle size={15} />
          <span>إسعافات أولية طارئة لحماية جهازك من التلف الدائم 🚨</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px] sm:text-[11px] text-slate-300">
          <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="font-bold text-rose-300 block">💧 إذا وقع الجهاز بالماء:</span>
            <p>طفيه فوراً وما تحطه على الشاحن نهائياً! الشحن مع الرطوبة يسبب شورت يحرق المعالج. وسالفة الرز لا تعتمد عليها.</p>
          </div>
          <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="font-bold text-rose-300 block">🔥 حرارة أو انتفاخ البطارية:</span>
            <p>افصل الشاحن فوراً، لا تضغط على الشاشة المرتفعة، وجيبه للمحل لتبديل البطارية بأمان قبل أن تنفجر أو تؤذي الشاشة.</p>
          </div>
          <div className="col-span-2 sm:col-span-1 p-2 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
            <span className="font-bold text-rose-300 block">📱 كسر الشاشة مع بقاء اللمس:</span>
            <p>لا تتأخر بتبديل الباغة حتى لا يتسرب الضغط للشاشة الداخلية أو تتأكسد خطوط اللمس الحساسة.</p>
          </div>
        </div>
      </div>

      {/* Official Bottom Note (Informational Only) */}
      <div className="p-2 sm:p-3.5 rounded-xl sm:rounded-2xl bg-black/40 border border-white/10 text-center text-[10px] sm:text-xs text-slate-300 space-y-0.5">
        <p className="font-bold text-rose-400">💡 تنويه متجر نيو فون الرسمي:</p>
        <p className="text-[10px] sm:text-[11px] text-slate-400">
          هذه الصفحة مخصصة لعرض وشرح كافة خدمات الصيانة المادية المتوفرة في نيو فون. يتم فحص الجهاز وتقدير القطع المطلوبة بالمحل أمام الزبون لضمان الشفافية والثقة الكاملة.
        </p>
      </div>
    </div>
  );
};

const ICloudServiceShowcase: React.FC = () => {
  const { placeCustomOrder, navigateTo, footerConfig } = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [cardImage, setCardImage] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<any | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('حجم الصورة كبير جداً، يرجى اختيار صورة أقل من 5 ميغابايت');
      return;
    }

    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      setCardImage(result);
      setErrorMessage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setCardImage(null);
    setImageFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      setErrorMessage('⚠️ يرجى إدخال حقل الاسم الكامل');
      return;
    }

    if (!cleanPhone) {
      setErrorMessage('⚠️ يرجى إدخال حقل رقم الهاتف');
      return;
    }

    // Validate full birth date
    if (!birthDay || !birthMonth || !birthYear) {
      setErrorMessage('⚠️ يرجى إكمال حقل المواليد كاملة (اليوم والشهر والسنة)');
      return;
    }

    const fullBirthDateStr = `${birthDay.padStart(2, '0')} / ${birthMonth.padStart(2, '0')} / ${birthYear}`;

    setIsSubmitting(true);

    try {
      const icloudProduct: Product = {
        id: 'icloud_official_service',
        name: 'إنشاء حساب أيكلود رسمي وموثق (Apple ID)',
        category: 'icloud',
        price: 10000,
        currency: 'د.ع',
        description: 'حساب Apple ID رسمي ونظامي خاص بك مع الأمان وضمان نيو فون',
        image: 'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=600&auto=format&fit=crop&q=80'
      };

      const customFields: Record<string, string> = {
        'الاسم الكامل': cleanName,
        'رقم الهاتف': cleanPhone,
        'المواليد كاملة': fullBirthDateStr,
        'صورة مرفقة': cardImage ? 'تم إرفاق صورة اختيارية' : 'بدون صورة'
      };

      const order = await placeCustomOrder(
        [{ product: icloudProduct, quantity: 1, customFields }],
        cleanName,
        cleanPhone
      );

      setSubmittedOrder(order);
    } catch (err: any) {
      setErrorMessage('حدث خطأ أثناء إرسال الطلب، يرجى إعادة المحاولة');
    } finally {
      setIsSubmitting(false);
    }
  };

  const rawPhone = footerConfig?.phone || '07718001800';
  const cleanPhoneNum = rawPhone.replace(/[^0-9]/g, '');
  const finalWaPhone = cleanPhoneNum.startsWith('0') ? '964' + cleanPhoneNum.substring(1) : cleanPhoneNum;
  const whatsappUrl = submittedOrder
    ? `https://wa.me/${finalWaPhone}?text=${encodeURIComponent(
        `مرحباً نيو فون، قمت بإرسال طلب حساب أيكلود رسمي:\n- رقم الطلب: ${submittedOrder.id}\n- الاسم: ${fullName}\n- الهاتف: ${phone}\n- المواليد: ${birthDay}/${birthMonth}/${birthYear}\n- السعر: 10,000 د.ع`
      )}`
    : '';

  return (
    <div id="newphone-icloud-service-page" className="space-y-2 sm:space-y-4 animate-fade-in text-right max-w-3xl mx-auto" dir="rtl">
      {/* 1. Header Banner & Trust Guarantee */}
      <div className="p-2 sm:p-5 rounded-xl sm:rounded-3xl bg-gradient-to-br from-[#12020a]/95 via-[#230412]/90 to-[#12020a]/95 border sm:border-2 border-rose-500/35 shadow-2xl relative overflow-hidden space-y-2 sm:space-y-3">
        <div className="absolute top-0 right-0 w-56 h-56 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 sm:gap-3 border-b border-rose-500/20 pb-2 sm:pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-sky-500 via-rose-600 to-amber-500 p-0.5 shadow-xl flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#1b030a] rounded-[10px] sm:rounded-[14px] flex items-center justify-center">
                <Cloud size={18} className="text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.7)] sm:w-[22px] sm:h-[22px]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-sm sm:text-lg font-black text-white">خدمة إنشاء وتوثيق حساب أيكلود (iCloud) ☁️</h1>
                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-black">
                  ضمان رسمي 100%
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-rose-200/80 font-medium mt-0.5">حساب Apple ID رسمي ونظامي خاص بك مع تسليم كامل للمعلومات والأسئلة السرية</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-rose-950/70 border border-rose-500/35 px-2 py-1 sm:px-3 sm:py-1.5 rounded-xl shadow-md">
            <span className="text-[10px] sm:text-[11px] text-rose-300 font-bold">سعر الخدمة:</span>
            <span className="text-xs sm:text-base font-black text-amber-400 font-sans">10,000 د.ع فقط</span>
          </div>
        </div>

        {/* 4 Feature badges */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
          <div className="p-2 rounded-xl bg-black/35 border border-rose-500/20 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-200">
            <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
            <span className="font-bold">ضمان حقيقي وثقة 100%</span>
          </div>
          <div className="p-2 rounded-xl bg-black/35 border border-rose-500/20 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-200">
            <Lock size={13} className="text-sky-400 shrink-0" />
            <span className="font-bold">خصوصية وأمان مطلق</span>
          </div>
          <div className="p-2 rounded-xl bg-black/35 border border-rose-500/20 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-200">
            <Smartphone size={13} className="text-amber-400 shrink-0" />
            <span className="font-bold">تنزيل ونسخ احتياطي فوراً</span>
          </div>
          <div className="p-2 rounded-xl bg-black/35 border border-rose-500/20 flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-200">
            <CheckCircle2 size={13} className="text-rose-400 shrink-0" />
            <span className="font-bold">تسليم فوري للمعلومات</span>
          </div>
        </div>
      </div>

      {/* 2. Form Card for iCloud Request */}
      <form onSubmit={handleSubmit} className="p-2 sm:p-6 rounded-xl sm:rounded-3xl bg-[#1d040e]/90 border border-rose-500/30 shadow-2xl space-y-2.5 sm:space-y-4">
        <div className="border-b border-rose-500/20 pb-2 sm:pb-3">
          <h2 className="text-xs sm:text-base font-black text-white flex items-center gap-1.5">
            <User size={15} className="text-rose-400" />
            <span>بيانات صاحب الحساب المطلوبة للإنشاء</span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
            يرجى ملء الحقول التالية بدقة ليتم إصدار الحساب النظامي باسمك ومعلوماتك
          </p>
        </div>

        {/* Error alert */}
        {errorMessage && (
          <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2 animate-shake">
            <AlertTriangle size={14} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 sm:gap-3.5">
          {/* FIELD 1: Full Name */}
          <div className="space-y-1.5">
            <label className="text-[11px] sm:text-xs font-black text-slate-200 flex items-center gap-1.5">
              <User size={13} className="text-rose-400" />
              <span>حقل الاسم الكامل (الثنائي أو الثلاثي) *</span>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="مثال: محمد هادي علي"
              required
              className="w-full bg-black/50 border border-rose-500/30 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-rose-500 font-bold transition-colors"
            />
          </div>

          {/* FIELD 2: Phone Number */}
          <div className="space-y-1.5">
            <label className="text-[11px] sm:text-xs font-black text-slate-200 flex items-center gap-1.5">
              <Phone size={13} className="text-rose-400" />
              <span>حقل رقم الهاتف للتواصل واستلام الحساب *</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setErrorMessage(null);
              }}
              placeholder="مثال: 07712345678"
              required
              dir="ltr"
              className="w-full bg-black/50 border border-rose-500/30 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-rose-500 font-mono font-bold text-right transition-colors"
            />
          </div>
        </div>

        {/* FIELD 3: Full Date of Birth (مواليد كاملة: اليوم / الشهر / السنة) */}
        <div className="space-y-1.5">
          <label className="text-[11px] sm:text-xs font-black text-slate-200 flex items-center gap-1.5">
            <Calendar size={13} className="text-amber-400" />
            <span>حقل المواليد كاملة (اليوم / الشهر / السنة) *</span>
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {/* Day */}
            <div>
              <input
                type="number"
                min="1"
                max="31"
                value={birthDay}
                onChange={(e) => {
                  setBirthDay(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="اليوم (1-31)"
                required
                className="w-full bg-black/50 border border-rose-500/30 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono font-bold text-center transition-colors"
              />
            </div>
            {/* Month */}
            <div>
              <input
                type="number"
                min="1"
                max="12"
                value={birthMonth}
                onChange={(e) => {
                  setBirthMonth(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="الشهر (1-12)"
                required
                className="w-full bg-black/50 border border-rose-500/30 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono font-bold text-center transition-colors"
              />
            </div>
            {/* Year */}
            <div>
              <input
                type="number"
                min="1940"
                max="2024"
                value={birthYear}
                onChange={(e) => {
                  setBirthYear(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="السنة (مثال: 1998)"
                required
                className="w-full bg-black/50 border border-rose-500/30 rounded-xl px-2.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400 font-mono font-bold text-center transition-colors"
              />
            </div>
          </div>
        </div>

        {/* FIELD 4: Optional Image Upload (حقل اختياري للصورة) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-slate-200 flex items-center gap-1.5">
              <Camera size={14} className="text-sky-400" />
              <span>حقل اختياري للصورة (بطاقة، كارت أو صورة شخصية)</span>
            </label>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-bold">
              اختياري
            </span>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
            id="icloud-card-image-input"
          />

          {!cardImage ? (
            <label
              htmlFor="icloud-card-image-input"
              className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-rose-500/30 hover:border-rose-500/60 rounded-2xl bg-black/30 hover:bg-black/40 cursor-pointer transition-all duration-200 group"
            >
              <div className="p-2.5 rounded-full bg-rose-500/10 group-hover:bg-rose-500/20 text-rose-300 mb-1.5 transition-colors">
                <Upload size={19} />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                اضغط هنا لرفع أو التقاط صورة (اختياري)
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5">
                يدعم JPG, PNG حتى 5 ميغابايت
              </span>
            </label>
          ) : (
            <div className="relative p-2.5 rounded-2xl bg-black/50 border border-rose-500/40 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <img
                  src={cardImage}
                  alt="الصورة المرفقة"
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-12 object-cover rounded-xl border border-white/20 shadow-md"
                />
                <div>
                  <div className="flex items-center gap-1 text-emerald-400 text-xs font-black">
                    <CheckCircle2 size={13} />
                    <span>تم إرفاق الصورة بنجاح</span>
                  </div>
                  <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                    {imageFileName || 'صورة مرفقة'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRemoveImage}
                className="px-2.5 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <X size={13} />
                <span>حذف الصورة</span>
              </button>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full h-8 sm:h-10 px-4 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 shadow-xl cursor-pointer ${
              isSubmitting
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-l from-rose-600 via-amber-500 to-rose-600 hover:from-rose-500 hover:to-amber-400 text-slate-950 border border-amber-300/40 shadow-rose-950/60 active:scale-95 duration-150'
            }`}
          >
            <Cloud size={15} />
            <span>
              {isSubmitting
                ? 'جاري إرسال طلب إنشاء الحساب...'
                : 'إرسال طلب إنشاء حساب الأيكلود (10,000 د.ع) ☁️'}
            </span>
          </button>
        </div>
      </form>

      {/* Confirmation Modal when order is submitted */}
      <AnimatePresence>
        {submittedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 20 }}
              className="max-w-sm w-full p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#1d0510] via-[#2a0718] to-[#14020a] border-2 border-rose-500/50 shadow-2xl text-center space-y-4 relative overflow-hidden"
            >
              <div className="w-13 h-13 mx-auto rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 text-2xl shadow-xl">
                <CheckCircle2 size={28} />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-white">تم استلام طلبك بنجاح! ☁️🎉</h3>
                <p className="text-xs text-slate-300">
                  سيقوم كادر نيو فون بإعداد حساب الأيكلود الخاص بك وتسليمك الإيميل وكلمة السر فورياً.
                </p>
              </div>

              {/* Summary Card */}
              <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 text-right space-y-2 text-xs">
                <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                  <span className="text-slate-400">رقم الطلب:</span>
                  <span className="font-mono font-bold text-amber-400">{submittedOrder.id}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                  <span className="text-slate-400">الاسم:</span>
                  <span className="font-bold text-white">{fullName}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                  <span className="text-slate-400">رقم الهاتف:</span>
                  <span className="font-mono text-white" dir="ltr">{phone}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                  <span className="text-slate-400">المواليد:</span>
                  <span className="font-mono text-white">{birthDay}/{birthMonth}/{birthYear}</span>
                </div>
                <div className="flex justify-between items-center pt-0.5">
                  <span className="text-slate-400">المبلغ:</span>
                  <span className="font-black text-emerald-400">10,000 د.ع فقط</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-l from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-xs shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <MessageCircle size={16} />
                    <span>تأكيد ومتابعة الطلب عبر واتساب 💬</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSubmittedOrder(null);
                    navigateTo('history');
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  عرض في سجل طلباتي 📋
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSubmittedOrder(null);
                    setFullName('');
                    setPhone('');
                    setBirthDay('');
                    setBirthMonth('');
                    setBirthYear('');
                    setCardImage(null);
                    setImageFileName('');
                  }}
                  className="w-full py-2 rounded-xl text-slate-400 hover:text-white text-xs font-medium cursor-pointer"
                >
                  إغلاق ومتابعة التصفح
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const CategoryDetail: React.FC = () => {
  const { currentUser } = useAuth();
  const { 
    selectedCategory, 
    selectedSubcategory, 
    isLoading, 
    setActiveProductDetail, 
    navigateTo,
    products,
    updateProduct,
    customSubcategoryLabels,
    categoriesOrder
  } = useStore();

  const getSubLabel = (key: string) => customSubcategoryLabels?.[key] || SUBCATEGORIES_LABELS[key] || key;

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'priceAsc' | 'priceDesc'>('default');
  const [activeTypeTab, setActiveTypeTab] = useState<string>('all');

  // Sync / Reset custom sub-tab filter on subcategory change
  useEffect(() => {
    if (selectedSubcategory === 'mobile_game_ludo') {
      setActiveTypeTab('ذهب يلا لودو 🪙');
    } else {
      setActiveTypeTab('all');
    }
  }, [selectedSubcategory]);

  // Dynamically collect products of the current category/subcategory to extract unique types
  const currentSubcategoryProducts = React.useMemo(() => {
    return products.filter((p) => {
      if (p.storeId) return false; // Filter out investor store products
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (selectedSubcategory) {
        if (selectedSubcategory.startsWith('mobile_game_')) {
          if (p.subcategory !== selectedSubcategory) return false;
        } else if (selectedSubcategory === 'mobile_game') {
          if (!p.subcategory?.startsWith('mobile_game_') && p.subcategory !== 'mobile_game') return false;
        } else {
          if (p.subcategory !== selectedSubcategory) return false;
        }
      }
      return true;
    });
  }, [products, selectedCategory, selectedSubcategory]);

  // Extract all unique 'type' values from these products
  const availableTypeTabs = React.useMemo(() => {
    const types = new Set<string>();
    // Guarantee legacy Ludo options
    if (selectedSubcategory === 'mobile_game_ludo') {
      types.add('ذهب يلا لودو 🪙');
      types.add('جواهر يلا لودو 💎');
    }
    
    currentSubcategoryProducts.forEach((p) => {
      if (p.type && p.type.trim() !== '') {
        types.add(p.type.trim());
      }
    });
    return Array.from(types).filter(t => t !== 'gold' && t !== 'jewels');
  }, [currentSubcategoryProducts, selectedSubcategory]);

  // Share link states
  const [copiedProdId, setCopiedProdId] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 4500);
  };

  // 3D Tilt interactivity handlers (desktop hover pointers only to prevent mobile touch reflows)
  const handleMouseMove = React.useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xc = (x / rect.width) - 0.5;
    const yc = (y / rect.height) - 0.5;

    const rotateX = yc * -10;
    const rotateY = xc * 10;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.transition = 'transform 0.08s ease-out, border-color 0.2s';
    card.style.zIndex = '10';
  }, []);

  const handleMouseLeave = React.useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.transition = 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.2s';
    card.style.zIndex = '';
  }, []);

  const handleShareProduct = (e: React.MouseEvent, productId: string, productName: string) => {
    e.stopPropagation(); // Prevent opening purchase modal
    const shareUrl = `${window.location.origin}${window.location.pathname}#/product/${productId}`;
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopiedProdId(productId);
        setToastMsg(`تم نسخ رابط "${productName}" بنجاح! يمكن لزبائن نيو فون فتحه مباشرة 📱🔗`);
        setShowToast(true);
        setTimeout(() => {
          setCopiedProdId(null);
        }, 2200);
        setTimeout(() => {
          setShowToast(false);
        }, 4000);
      }).catch((err) => {
        console.error('Failed to copy text', err);
      });
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      textArea.style.position = 'fixed'; // Avoid scrolling to bottom
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        setCopiedProdId(productId);
        setToastMsg(`تم نسخ رابط "${productName}" بنجاح! 📱🔗`);
        setShowToast(true);
        setTimeout(() => setCopiedProdId(null), 2200);
        setTimeout(() => setShowToast(false), 4000);
      } catch (err) {
        console.error('Fallback copy fails', err);
      }
      document.body.removeChild(textArea);
    }
  };

  // Auto-select first subcategory tab when entering any section (بدون قائمة الكل)
  useEffect(() => {
    const currentTabs = getSubcategoriesTabs();
    if (currentTabs.length > 0) {
      if (!selectedSubcategory || !currentTabs.some(t => t.subId === selectedSubcategory)) {
        navigateTo('category', selectedCategory, currentTabs[0].subId, false);
      }
    }
  }, [selectedCategory, selectedSubcategory]);

  // Map category code to human titles in Arabic
  const categoryHeaders: Record<string, { title: string; subtitle: string; icon: React.ReactNode }> = {
    phone_maintenance: {
      title: 'دليل خدمات صيانة الهواتف وقطع الغيار الأصلية 🛠️',
      subtitle: 'صفحة تعريفية شاملة لكافة خدمات الصيانة المادية، تبديل الشاشات، البطاريات، البورد وكاميرات الهواتف',
      icon: <Wrench size={24} className="text-rose-400" />
    },
    phone_software: {
      title: 'دليل خدمات برمجة وسوفتوير وتفليش الهواتف ⚡',
      subtitle: 'صفحة تعريفية شاملة لكافة حلول السوفتوير، فك الحمايات، تخطي FRP، إصلاح البوت لوب وفك قفل الشبكات',
      icon: <Cpu size={24} className="text-amber-400" />
    },
    icloud: {
      title: 'قسم خدمات وحسابات أيكلود (iCloud) ☁️',
      subtitle: 'إنشاء حسابات أيكلود وApple ID رسمية وموثقة مع ضمان الأمان والثقة الكاملة وبسعر رمزي 10,000 د.ع فقط',
      icon: <Cloud size={24} className="text-sky-400" />
    },
    console_games: {
      title: 'ألعاب الكونسول والبطاقات الرقمية 🎮',
      subtitle: 'شحن بطاقات وحسابات بلايستيشن، واكس بوكس، وبي سي وأكواد معتمدة',
      icon: <Gamepad2 size={24} className="text-pink-500" />
    },
    mobile_games: {
      title: 'شحن ألعاب الموبايل الفوري والآيدي 📱',
      subtitle: 'شحن شدات ببجي، كوينز بيس، جواهر فري فاير، لودو وروبلوكس تلقائياً',
      icon: <Smartphone size={24} className="text-amber-500" />
    },
    currency: {
      title: 'العملات والبطاقات الرقمية الكبرى',
      subtitle: 'نوفر عملات تيك توك وهدايا الداعمين بالإضافة لبطاقات الاستور والآيتونز السريعة',
      icon: <Coins size={24} className="text-yellow-500" />
    },
    applications: {
      title: 'تطبيقات بريميوم واشتراكات ترفيهية',
      subtitle: 'حجز حسابات وشاشات كاملة نتفلكس، تود بلس، تلغرام، كانفا ومحررات بيكس آرت',
      icon: <Smartphone size={24} className="text-blue-500" />
    },
    social_media: {
      title: 'بوابة ترويج وحسابات السوشيال ميديا',
      subtitle: 'نعمل على زيادة وتكبير حسابات التيك توك وتامين قنوات بث، بالإضافة لبيع وشراء معتمد',
      icon: <Share2 size={24} className="text-violet-500" />
    },
    physical: {
      title: 'المنتجات الملموسة والشحن العراقي',
      subtitle: 'الوصلات والملحقات الممتازة وسماعات الرأس وأيادي التحكم الاحترافية للمنازل وباب داركم',
      icon: <ShoppingBag size={24} className="text-amber-600" />
    }
  };

  const getCategoryHeader = () => {
    if (!selectedCategory) {
      return {
        title: 'جميع خدمات نيو فون الرقمية',
        subtitle: 'شاهد كافة الباقات والألعاب والخدمات المتكاملة المتاحة للشحن الفوري والتوصيل العاجل',
        icon: <CornerDownLeft size={24} className="text-amber-500" />
      };
    }
    
    if (categoryHeaders[selectedCategory]) {
      return categoryHeaders[selectedCategory];
    }
    
    const dynamicCat = categoriesOrder?.find(c => c.id === selectedCategory);
    if (dynamicCat) {
      return {
        title: dynamicCat.label,
        subtitle: `تصفح باقات وألعاب قسم ${dynamicCat.label} المميزة والمتاحة فورا`,
        icon: <Gamepad2 size={24} className="text-amber-500" />
      };
    }

    return {
      title: selectedCategory,
      subtitle: 'قسم مخصص لشحن الباقات والمستلزمات الرقمية المتكاملة بأسعار حصرية',
      icon: <Gamepad2 size={24} className="text-amber-500" />
    };
  };

  const header = getCategoryHeader();

  const [showScrollTop, setShowScrollTop] = useState(false);

  // Monitor scroll behavior with clean passive listeners for high scrolling fps
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Convert uploaded image file to Data URL Base64 for store update
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, productId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.2 * 1024 * 1024) {
      triggerToast("⚠️ انتبه: حجم هذه الصورة كبير جداً وقد يسبب بطئاً طفيفاً للزبائن ذوي الاتصال الضعيف. يُنصح بأن يكون مقاس الصورة أقل من 500 كيلوبايت (KB) للحفاظ على السرعة الخارقة للموقع.");
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        updateProduct(productId, { image: reader.result }).then((success) => {
          if (success) {
            triggerToast('تم شحن وتعديل صورة المنتج بنجاح! 📸🎉');
          } else {
            triggerToast('فشل في حفظ الصورة، يرجى المحاولة لاحقاً.');
          }
        });
      }
    };
    reader.readAsDataURL(file);
  };

  // Helper to parse product title for package count and unit
  const parsePackage = (productName: string) => {
    const clean = productName.replace(/[🪙💎🔥]/g, '').trim();
    let target = clean;
    if (clean.includes(':')) {
      target = clean.split(':')[1].trim();
    } else if (clean.includes('-')) {
      target = clean.split('-')[1].trim();
    }
    const match = target.match(/^([\d,.\s]+)\s*(.*)$/);
    if (match) {
      return {
        amount: match[1].trim(),
        unit: match[2].trim() || 'شحنة'
      };
    }
    return {
      amount: productName,
      unit: 'حزمة'
    };
  };

  // Base Products Filter wrapped in useMemo to prevent redundant array recreations
  const filtered = React.useMemo(() => {
    let result = products.filter((p) => {
      // Category match
      if (selectedCategory && p.category !== selectedCategory) return false;
      
      // Subcategory match (or nested mobile games match)
      if (selectedSubcategory) {
        if (selectedSubcategory.startsWith('mobile_game_')) {
          if (p.subcategory !== selectedSubcategory) return false;
        } else if (selectedSubcategory === 'mobile_game') {
          if (!p.subcategory?.startsWith('mobile_game_') && p.subcategory !== 'mobile_game') return false;
        } else {
          if (p.subcategory !== selectedSubcategory) return false;
        }
      }

      // Special sub-tabs for Ludo
      if (selectedSubcategory === 'mobile_game_ludo') {
        if (activeTypeTab === 'ذهب يلا لودو 🪙' || activeTypeTab === 'gold') {
          if (!(p.type === 'gold' || p.type === 'ذهب يلا لودو 🪙' || p.name.includes('ذهب') || p.id.includes('gold'))) return false;
        } else if (activeTypeTab === 'جواهر يلا لودو 💎' || activeTypeTab === 'jewels') {
          if (!(p.type === 'jewels' || p.type === 'جواهر يلا لودو 💎' || p.name.includes('جوهر') || p.name.includes('جواهر') || p.id.includes('jewel') || p.id.includes('jewels'))) return false;
        }
      } else if (activeTypeTab !== 'all') {
        // Dynamic subclassification filter for other subcategories
        if (p.type !== activeTypeTab) return false;
      }

      // Local Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = p.name.toLowerCase().includes(q);
        const descMatch = p.description.toLowerCase().includes(q);
        const subLabel = p.subcategory ? (getSubLabel(p.subcategory) || '').toLowerCase().includes(q) : false;
        return titleMatch || descMatch || subLabel;
      }

      return true;
    });

    // Sort Filter items efficiently
    if (sortBy === 'priceAsc') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [selectedCategory, selectedSubcategory, searchQuery, sortBy, products, activeTypeTab]);

  // Relevant subcategories list for category filter tabs (بدون "الكل" وتبدأ فورياً من أول قسم)
  const getSubcategoriesTabs = () => {
    if (selectedCategory === 'console_games') {
      return [
        { id: 'ps', label: 'PS Store 🎮', subId: 'ps' },
        { id: 'xbox', label: 'Xbox 🟢', subId: 'xbox' },
        { id: 'pc', label: 'PC Gift Cards 💻', subId: 'pc' }
      ];
    } else if (selectedCategory === 'mobile_games') {
      return [
        { id: 'pubg', label: 'ببجي UC 🗺️', subId: 'mobile_game_pubg' },
        { id: 'pes', label: 'بيس كوينز ⚽', subId: 'mobile_game_pes' },
        { id: 'ludo', label: 'يلا لودو 🎲', subId: 'mobile_game_ludo' },
        { id: 'ff', label: 'فري فاير 💎', subId: 'mobile_game_free_fire' },
        { id: 'fc', label: 'إف سي FC 🎮', subId: 'mobile_game_fc' },
        { id: 'roblox', label: 'روبلوكس 🧱', subId: 'mobile_game_roblox' },
        { id: 'new_state', label: 'نيو ستيت 🦾', subId: 'mobile_game_new_state' }
      ];
    } else if (selectedCategory === 'currency') {
      return [
        { id: 'tiktok', label: 'عملات تيك توك 🪙', subId: 'tiktok_coins' },
        { id: 'itunes', label: 'ايتونز كارت 🎵', subId: 'itunes' }
      ];
    } else if (selectedCategory === 'applications') {
      return [
        { id: 'netflix', label: 'نتفلكس 🎬', subId: 'netflix' },
        { id: 'play_store', label: 'Play Star ⭐', subId: 'play_store' },
        { id: 'video_star', label: 'فيديو ستار 🌟', subId: 'video_star' },
        { id: 'tod', label: 'TOD ⚽', subId: 'tod' },
        { id: 'telegram', label: 'تلي أغرام ✈️', subId: 'telegram' },
        { id: 'youtube', label: 'يوتيوب ▶️', subId: 'youtube' },
        { id: 'iraqi_platform', label: 'المنصة العراقية 🇮🇶', subId: 'iraqi_platform' },
        { id: 'crunchyroll', label: 'كرانشيرول ⛩️', subId: 'crunchyroll' },
        { id: 'canva', label: 'كانفا 🎨', subId: 'canva' },
        { id: 'picsart', label: 'بيكس آرت 🖌️', subId: 'picsart' }
      ];
    } else if (selectedCategory === 'social_media') {
      return [
        { id: 'boosting', label: 'رشق وحسابات 🚀', subId: 'boosting' },
        { id: 'accounts', label: 'بيع وشراء الحسابات 👥', subId: 'accounts' }
      ];
    }
    return [];
  };

  const tabs = React.useMemo(() => getSubcategoriesTabs(), [selectedCategory]);
  const showSkeleton = isLoading;

  return (
    <div id="buma-category-view" className="space-y-2 sm:space-y-4 pb-6 sm:pb-10 text-right animate-fade-in text-slate-100">
      
      {/* Top back navigation and Section Title bar */}
      <div className="flex flex-row items-center justify-between gap-2 bg-slate-900/60 p-2 sm:p-4 rounded-xl sm:rounded-2xl border border-white/5 backdrop-blur-sm font-sans">
        <div className="flex items-center gap-2 text-right min-w-0">
          <div className="p-1 w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/10">
            {header.icon}
          </div>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-base font-black text-white truncate">{header.title}</h1>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1">{header.subtitle}</p>
          </div>
        </div>
        
        <button
          onClick={() => navigateTo('home')}
          className="h-8 sm:h-9 px-2.5 sm:px-3.5 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-[#05091a] font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-lg shadow-amber-500/10 transition-all duration-200 hover:-translate-x-1 active:scale-95 shrink-0"
        >
          <span>الرجوع للرئيسية 📱</span>
          <CornerDownLeft size={12} className="stroke-[3]" />
        </button>
      </div>

      {/* 1. Phone Software Showcase (صفحة موحدة لجميع خدمات البرمجة للقراءة فقط وبدون أسعار) */}
      {selectedCategory === 'phone_software' && (
        <PhoneSoftwareShowcase />
      )}

      {/* 2. Phone Maintenance Showcase (صفحة موحدة لجميع خدمات الصيانة للقراءة فقط وبدون أسعار) */}
      {selectedCategory === 'phone_maintenance' && (
        <PhoneMaintenanceShowcase />
      )}

      {/* 3. iCloud Service Showcase (صفحة مخصصة لإنشاء حسابات أيكلود مع خانات الاسم، الهاتف، المواليد والصورة) */}
      {selectedCategory === 'icloud' && (
        <ICloudServiceShowcase />
      )}

      {/* 4. Interactive Store Catalog for all other categories */}
      {selectedCategory !== 'phone_software' && selectedCategory !== 'phone_maintenance' && selectedCategory !== 'icloud' && (
        <>
      {/* Dynamic Subcategory Filter Tabs inside catalog display */}
      {tabs.length > 0 && (
        <div className="space-y-1">
          <span className="block text-[10px] sm:text-[11px] font-semibold text-slate-400">
            تصفية فرعية لسرعة الشحن والطلب:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {tabs.map((tab) => {
              const isActive = selectedSubcategory === tab.subId;
              const displayLabel = tab.subId ? getSubLabel(tab.subId) : tab.label;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigateTo('category', selectedCategory, tab.subId)}
                  className={`h-[30px] sm:h-8 px-2 sm:px-3 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black whitespace-nowrap transition-all border shrink-0 cursor-pointer flex items-center justify-center ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/15 font-black'
                      : 'bg-[#0d143c]/50 text-slate-300 border-white/5 hover:bg-white/5'
                  }`}
                >
                  {displayLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Dynamic Subcategories Sub-Tabs Selector inside any subcategory */}
      {availableTypeTabs.length > 0 && (
        <div className="flex justify-center my-2 sm:my-3.5 animate-fade-in">
          <div className="bg-[#0a102e]/70 border border-white/10 backdrop-blur-md p-1 rounded-xl sm:rounded-2xl flex items-center flex-wrap justify-center max-w-lg w-full shadow-inner gap-1">
            {availableTypeTabs.map((tab) => {
              const isActive = activeTypeTab === tab || (selectedSubcategory === 'mobile_game_ludo' && (
                (tab === 'ذهب يلا لودو 🪙' && (activeTypeTab === 'ذهب يلا لودو 🪙' || activeTypeTab === 'gold')) ||
                (tab === 'جواهر يلا لودو 💎' && (activeTypeTab === 'جواهر يلا لودو 💎' || activeTypeTab === 'jewels'))
              ));
              
              const isGems = tab.includes('جوهر') || tab.includes('جواهر') || tab.toLowerCase().includes('jewel') || tab.toLowerCase().includes('gem') || tab.toLowerCase().includes('diamond');
              const activeColorClass = isGems
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10'
                : 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10';

              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTypeTab(activeTypeTab === tab ? 'all' : tab);
                  }}
                  className={`h-[30px] sm:h-8 px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-black rounded-lg sm:rounded-xl transition-all duration-300 flex items-center justify-center gap-1 cursor-pointer shrink-0 ${
                    isActive
                      ? activeColorClass
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{tab}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Product Display Cards list */}
      {showSkeleton ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 md:gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center bg-[#0d143c]/25 rounded-2xl border border-white/8 max-w-md mx-auto space-y-3 font-sans shadow-2xl">
          {searchQuery.trim() ? (
            <>
              <span className="text-2xl block">🏜️</span>
              <h4 className="font-extrabold text-white text-sm">عذراً، لم نجد أي نتائج متطابقة للبحث!</h4>
              <p className="text-xs text-slate-400">
                جرب تعديل كلمات البحث لتجد حزم الألعاب شحن فوري أو تواصل مع الدعم الفني لمساعدتك.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                }}
                className="glass-btn-primary text-slate-950 font-black py-1.5 px-4 text-xs rounded-xl transition-all cursor-pointer mt-1.5"
              >
                إعادة تعيين البحث
              </button>
            </>
          ) : (
            <>
              <span className="text-2xl block animate-bounce">⏳</span>
              <h4 className="font-extrabold text-amber-500 text-sm">يتوفر هذا المنتج قريباً جداً بثوانٍ! ✨</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                ترقبوا توفير هذه الخدمة بأقوى العروض الحصرية وبشكل تلقائي فوري وسلس عبر نيو فون 📱🔥
              </p>
              <button
                onClick={() => {
                  navigateTo('category', selectedCategory, null);
                }}
                className="glass-btn-primary text-slate-950 font-black py-1.5 px-4 text-xs rounded-xl transition-all cursor-pointer mt-1.5"
              >
                تصفح باقي الخدمات المتاحة
              </button>
            </>
          )}
        </div>
      ) : (
        /* Check if we render glassmorphic grid or standard catalog cards */
        (() => {
          const containsGlassStyle = filtered.some(p => p.displayStyle === 'glass');
          const isGlassGrid = selectedSubcategory === 'mobile_game_pubg' || 
                              selectedSubcategory === 'mobile_game_ludo' || 
                              selectedSubcategory === 'tiktok_coins' ||
                              selectedSubcategory === 'mobile_game_pes' ||
                              selectedSubcategory === 'mobile_game_free_fire' ||
                              selectedSubcategory === 'mobile_game_fc' ||
                              selectedSubcategory === 'mobile_game_roblox' ||
                              containsGlassStyle;

          if (isGlassGrid) {
            return (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3.5 cv-auto">
                {filtered.map((product) => {
                  if (product.displayStyle === 'image_only') {
                     return (
                      <div
                        key={product.id}
                        className="col-span-1 sm:col-span-2 lg:col-span-2 group relative cursor-default overflow-hidden rounded-xl sm:rounded-2xl border border-white/15 bg-[#05091e]/75 h-24 sm:h-28 w-full flex flex-col items-center justify-between transition-colors duration-200 shadow-lg text-center font-sans"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 filter brightness-[0.85] contrast-[1.05]"
                        />
                        {/* Glassmorphic shiny overlay */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-900/40 to-transparent p-2 sm:p-3 text-right flex flex-col justify-end min-h-[50%] pointer-events-none">
                          <h4 className="font-extrabold text-white text-[11px] sm:text-sm line-clamp-1 mb-0.5">
                            {product.name}
                          </h4>
                          <span className="text-[10px] sm:text-[11px] font-black text-amber-400 flex items-center gap-1 justify-end">
                            <span>{product.price.toLocaleString()} {product.currency}</span>
                            <span>⚡</span>
                          </span>
                        </div>
                        <div className="absolute inset-0 border-2 border-white/5 rounded-xl sm:rounded-2xl transition-colors pointer-events-none" />
                      </div>
                    );
                  }

                  if (product.displayStyle === 'neon_vip') {
                    return (
                      <div
                        key={product.id}
                        className="col-span-1 sm:col-span-2 lg:col-span-2 group relative overflow-hidden border border-amber-500/30 rounded-xl sm:rounded-2xl p-2 sm:p-3 bg-gradient-to-l from-[#0c0f2a] via-[#07091f] to-[#040614] shadow-lg transition-colors duration-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-right cursor-default"
                      >
                        <div className="absolute -top-16 -left-16 w-28 h-28 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-50 opacity-20 blur-2xl pointer-events-none" />
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

                        {/* Right side: Image & Name */}
                        <div className="flex items-center gap-2 relative z-10 text-right">
                          <div className="w-9 h-9 sm:w-13 sm:h-13 rounded-full overflow-hidden border-2 border-amber-400/40 shrink-0 relative shadow-lg bg-[#090d23]">
                            <img
                              src={product.image}
                              alt={product.name}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute -top-1 -right-1 bg-amber-400 text-[#04081c] text-[6px] font-black p-0.5 rounded-full shadow-sm">
                              👑
                            </div>
                          </div>

                          <div className="flex flex-col justify-center text-right min-w-0">
                            <span className="text-[8px] font-black text-amber-400 tracking-wider mb-0.5">
                              VIP PREMIUM 👑
                            </span>
                            <h4 className="font-sans font-black text-white text-[11px] sm:text-sm line-clamp-1 tracking-tight">
                              {product.name}
                            </h4>
                            <span className="text-[9px] sm:text-[10px] text-slate-300 font-semibold mt-0.5 line-clamp-1">
                              {product.description || "باقة شحن أسطورية حصرية"}
                            </span>
                          </div>
                        </div>

                        {/* Left side: Price & Action */}
                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 border-t sm:border-t-0 sm:border-r border-white/10 pt-1.5 sm:pt-0 sm:pr-3 sm:min-w-[90px] relative z-10 text-right">
                          <div>
                            <span className="text-[8px] sm:text-[9px] text-slate-400 font-bold block">سعر العرض</span>
                            <span className="text-[11px] sm:text-sm font-black text-amber-500 font-sans block tracking-wider">
                              {product.price.toLocaleString()} {product.currency}
                            </span>
                          </div>
                          <div className="text-[9px] font-bold text-slate-400 bg-white/5 border border-white/10 py-0.5 px-1.5 rounded-lg flex items-center justify-center gap-1 select-none">
                            <span>متوفر للعرض</span>
                            <span>📱</span>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  let parsed = parsePackage(product.name);
                  if (product.subcategory === 'ps' || product.id.includes('playstation')) {
                    const matchClean = product.name.match(/(\d+)\s*\$/) || product.name.match(/\$\s*(\d+)/) || product.name.match(/(\d+)/);
                    if (matchClean) {
                      parsed = {
                        amount: `${matchClean[1]}$`,
                        unit: product.type || 'ستور'
                      };
                    }
                  }
                  const isPubg = selectedSubcategory === 'mobile_game_pubg';
                  const isLudo = selectedSubcategory === 'mobile_game_ludo';
                  const isTiktok = selectedSubcategory === 'tiktok_coins';

                  // Glow color configuration
                  let glowColorClass = 'bg-amber-500/5 group-hover:bg-amber-500/10';
                  let borderHoverClass = 'hover:border-amber-500/30 hover:shadow-amber-500/5';
                  let badgeClass = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
                  let iconLabel = product.salesIcon || '🪙';
                  let glowColor = 'amber';

                  if (isLudo) {
                    if (activeTypeTab === 'ذهب يلا لودو 🪙' || activeTypeTab === 'gold' || product.type?.includes('gold') || product.name.includes('ذهب') || product.id.includes('gold')) {
                      glowColorClass = 'bg-amber-400/5 group-hover:bg-amber-400/10';
                      borderHoverClass = 'hover:border-amber-400/30 hover:shadow-amber-400/5';
                      badgeClass = 'text-amber-400 bg-amber-400/10 border-amber-400/20';
                      iconLabel = '🪙';
                      glowColor = 'amber';
                    } else {
                      glowColorClass = 'bg-cyan-500/5 group-hover:bg-cyan-500/10';
                      borderHoverClass = 'hover:border-cyan-500/30 hover:shadow-cyan-500/5';
                      badgeClass = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
                      iconLabel = '💎';
                      glowColor = 'cyan';
                    }
                  } else if (isTiktok) {
                    glowColorClass = 'bg-rose-500/5 group-hover:bg-rose-500/10';
                    borderHoverClass = 'hover:border-rose-500/30 hover:shadow-rose-500/5';
                    badgeClass = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
                    iconLabel = '🪙';
                    glowColor = 'rose';
                  } else if (product.salesIcon === '💎' || product.salesIcon === 'gem' || product.salesIcon === 'jewel') {
                    glowColorClass = 'bg-cyan-500/5 group-hover:bg-cyan-500/10';
                    borderHoverClass = 'hover:border-cyan-500/30 hover:shadow-cyan-500/5';
                    badgeClass = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
                    iconLabel = '💎';
                    glowColor = 'cyan';
                  } else if (product.salesIcon === '⚽' || product.salesIcon === 'pes' || product.salesIcon === 'fc') {
                    glowColorClass = 'bg-emerald-500/5 group-hover:bg-emerald-500/10';
                    borderHoverClass = 'hover:border-emerald-500/30 hover:shadow-emerald-500/5';
                    badgeClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
                    iconLabel = '⚽';
                    glowColor = 'emerald';
                  } else if (product.salesIcon === '🧱' || product.salesIcon === 'roblox') {
                    glowColorClass = 'bg-red-500/5 group-hover:bg-red-500/10';
                    borderHoverClass = 'hover:border-red-500/30 hover:shadow-red-500/5';
                    badgeClass = 'text-red-400 bg-red-500/10 border-red-500/20';
                    iconLabel = '🧱';
                    glowColor = 'red';
                  } else if (product.salesIcon === '🍿' || product.salesIcon === 'netflix') {
                    glowColorClass = 'bg-rose-600/5 group-hover:bg-rose-600/10';
                    borderHoverClass = 'hover:border-rose-600/30 hover:shadow-rose-600/5';
                    badgeClass = 'text-rose-400 bg-rose-500/10 border-rose-600/20';
                    iconLabel = '🍿';
                    glowColor = 'rose';
                  } else if (product.salesIcon === '🔑' || product.salesIcon === 'card') {
                    glowColorClass = 'bg-indigo-500/5 group-hover:bg-indigo-500/10';
                    borderHoverClass = 'hover:border-indigo-500/30 hover:shadow-indigo-500/5';
                    badgeClass = 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
                    iconLabel = '🔑';
                    glowColor = 'indigo';
                  } else if (product.salesIcon === '📺' || product.salesIcon === 'vod') {
                    glowColorClass = 'bg-sky-500/5 group-hover:bg-sky-500/10';
                    borderHoverClass = 'hover:border-sky-500/30 hover:shadow-sky-500/5';
                    badgeClass = 'text-sky-400 bg-sky-500/10 border-sky-500/20';
                    iconLabel = '📺';
                    glowColor = 'sky';
                  } else if (product.salesIcon === '⭐' || product.salesIcon === 'star') {
                    glowColorClass = 'bg-amber-400/5 group-hover:bg-amber-400/10';
                    borderHoverClass = 'hover:border-amber-400/30 hover:shadow-amber-400/5';
                    badgeClass = 'text-amber-400 bg-amber-400/10 border-amber-400/20';
                    iconLabel = '⭐';
                    glowColor = 'amber';
                  }

                  return (
                    <div
                      key={product.id}
                      onMouseMove={handleMouseMove}
                      onMouseLeave={handleMouseLeave}
                      data-glow-color={glowColor}
                      className={`group relative overflow-hidden border border-white/10 rounded-xl sm:rounded-2xl p-2 sm:p-3.5 bg-[#090e2d]/75 cursor-default text-center flex flex-col justify-between min-h-[125px] sm:min-h-[165px] will-change-transform ${borderHoverClass}`}
                    >
                      {/* Glowing decorative background orb */}
                      <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl transition-colors duration-300 pointer-events-none ${glowColorClass}`} />
                      
                      {/* Floating sale badges */}
                      {product.isHot && (
                        <div className="absolute top-1.5 left-1.5 z-20 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <div className="bg-gradient-to-l from-rose-600 to-amber-600 text-white font-black text-[8px] px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-md">
                            <Flame size={9} className="fill-white" />
                            <span>مميز 🔥</span>
                          </div>
                        </div>
                      )}

                      {/* Main Content Area */}
                      <div className="flex-1 flex flex-col items-center justify-center pt-1 pb-1.5 sm:pt-2 sm:pb-2.5">
                        {/* Package Core Value in massive typography */}
                        <span className="text-xl sm:text-3xl font-black block tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-200 bg-clip-text text-transparent font-sans">
                          {parsed.amount}
                        </span>
                        
                        {/* Elegant category-styled micro badge */}
                        <span className={`text-[9px] sm:text-[10px] font-black tracking-wider px-2 py-0.5 rounded-full mt-1 inline-flex items-center gap-1 ${badgeClass}`}>
                          <span>{iconLabel}</span>
                          <span>{parsed.unit}</span>
                        </span>
                      </div>

                      {/* Footer Section containing prices */}
                      <div className="border-t border-white/8 pt-1.5 mt-auto">
                        <span className="text-[8px] sm:text-[10px] text-slate-400 leading-none block mb-0.5">السعر المخفض:</span>
                        <span className="text-xs sm:text-sm font-black text-amber-500 font-sans block">
                          {product.price.toLocaleString()} {product.currency}
                        </span>
                        
                        {/* Micro action prompt inside grid */}
                        <div className="mt-1 text-[9px] sm:text-[10px] font-black tracking-wider text-slate-400 flex items-center justify-center gap-1 select-none">
                          <span>متوفر للعرض</span>
                          <span>📱</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          } else {
            return (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3.5 animate-zoom-in cv-auto">
                {filtered.map((product) => {
                  const subLabel = product.subcategory ? getSubLabel(product.subcategory) : null;
                  
                  // Dynamic background blur orb & badge styling for the glass standard card
                  let glowColorClass = 'bg-amber-500/5 group-hover:bg-amber-500/12';
                  let borderHoverClass = 'hover:border-amber-500/35 hover:shadow-[0_0_25px_rgba(245,158,11,0.08)]';
                  let badgeClass = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
                  
                  const isConsole = product.category === 'console_games' || product.subcategory?.includes('ps') || product.name.toLowerCase().includes('playstation') || product.name.toLowerCase().includes('ps');
                  const isApp = product.category === 'applications';
                  const isCurrency = product.category === 'currency' || product.subcategory?.includes('itunes');
                  const isMobileGame = product.category === 'mobile_games';

                  if (isConsole) {
                    glowColorClass = 'bg-blue-500/5 group-hover:bg-blue-500/15';
                    borderHoverClass = 'hover:border-blue-500/35 hover:shadow-[0_0_25px_rgba(59,130,246,0.08)]';
                    badgeClass = 'text-blue-400 bg-blue-500/10 border-blue-500/25';
                  } else if (isApp) {
                    glowColorClass = 'bg-sky-500/5 group-hover:bg-sky-500/15';
                    borderHoverClass = 'hover:border-sky-500/35 hover:shadow-[0_0_25px_rgba(14,165,233,0.08)]';
                    badgeClass = 'text-sky-400 bg-sky-500/10 border-sky-500/25';
                  } else if (isCurrency) {
                    glowColorClass = 'bg-yellow-500/5 group-hover:bg-yellow-500/15';
                    borderHoverClass = 'hover:border-yellow-500/35 hover:shadow-[0_0_25px_rgba(234,179,8,0.08)]';
                    badgeClass = 'text-yellow-400 bg-yellow-500/10 border-yellow-500/25';
                  } else if (isMobileGame) {
                    glowColorClass = 'bg-emerald-500/5 group-hover:bg-emerald-500/15';
                    borderHoverClass = 'hover:border-emerald-500/35 hover:shadow-[0_0_25px_rgba(16,185,129,0.08)]';
                    badgeClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25';
                  }

                  return (
                    <div
                      key={product.id}
                      onMouseMove={handleMouseMove}
                      onMouseLeave={handleMouseLeave}
                      className={`group border border-white/10 rounded-xl sm:rounded-2xl p-2 sm:p-3.5 bg-gradient-to-b from-[#090e30]/80 to-[#05091e]/80 shadow-lg flex flex-col relative h-full text-right font-sans transition-[transform,border-color] duration-200 will-change-transform ${borderHoverClass}`}
                    >
                      {/* Ambient background glow orb */}
                      <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl transition-colors duration-300 pointer-events-none ${glowColorClass}`} />

                      {/* Sale label if Hot banner */}
                      {product.isHot && (
                        <div className="absolute top-2 left-2 z-10 bg-rose-600 text-white font-black text-[8px] px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm">
                          <Flame size={9} className="fill-white" />
                          <span>الأكثر مبيعاً 🔥</span>
                        </div>
                      )}

                      {/* Cover image card with elegant glass border */}
                      <div className="w-full h-20 sm:h-32 rounded-lg sm:rounded-xl overflow-hidden relative bg-slate-900/40 mb-1.5 sm:mb-2 border border-white/8">
                        <LazyImage
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover transition-opacity duration-300 filter brightness-[0.88] contrast-[1.02]"
                        />
                      </div>

                      {/* Category name tag */}
                      <span className={`text-[9px] font-extrabold mb-1 self-start px-1.5 py-0.5 rounded border text-right transition-colors ${badgeClass}`}>
                        {subLabel || 'نيو فون'}
                      </span>

                      {/* Title */}
                      <h4 className="font-extrabold text-white text-xs sm:text-sm line-clamp-2 mb-1 transition-colors h-[28px] sm:h-[36px] overflow-hidden text-right leading-snug">
                        {product.name}
                      </h4>

                      {/* Sub text description */}
                      <p className="text-[10px] sm:text-xs text-slate-350 line-clamp-2 leading-relaxed mb-1.5 sm:mb-2 text-right">
                        {product.description}
                      </p>

                      {/* Pricing & actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pt-1.5 border-t border-white/10 mt-auto">
                        <div className="flex flex-col text-right">
                          <span className="text-[8px] sm:text-[9px] text-slate-400 leading-none">تكلفة الخدمة:</span>
                          <span className="text-[11px] sm:text-sm font-black text-amber-400 pt-0.5 font-sans">
                            {product.price.toLocaleString()} {product.currency}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1 w-full sm:w-auto">
                          <div className="bg-white/5 text-slate-400 border border-white/5 font-black h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs flex items-center justify-center w-full select-none">
                            متوفر للعرض والدعم 📱
                          </div>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            );
          }
        })()
      )}
        </>
      )}

      {/* BACK TO TOP FLOATING BUTTON WITH LAZY TRANSITIONS */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-5 right-5 p-2.5 sm:p-3 bg-amber-500 hover:bg-amber-600 hover:scale-110 active:scale-90 text-slate-950 rounded-full shadow-2xl transition-all duration-300 z-40 border border-white/10 cursor-pointer animate-fade-in"
          title="العودة لأعلى الصفحة"
          aria-label="الرجوع لأعلى الصفحة"
        >
          <ArrowUp size={18} className="stroke-[3]" />
        </button>
      )}

      {/* Copy success toast notification via AnimatePresence */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 bg-slate-950/95 border border-emerald-500/35 text-emerald-300 font-sans text-xs font-black rounded-2xl shadow-2xl shadow-emerald-500/10 min-w-[270px] justify-between backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 p-1.5 bg-emerald-500/10 rounded-xl">
                <Check size={14} className="stroke-[3]" />
              </span>
              <span className="text-right leading-relaxed">{toastMsg}</span>
            </div>
            <button 
              onClick={() => setShowToast(false)}
              className="text-slate-400 hover:text-white font-extrabold pr-2 text-base cursor-pointer"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
