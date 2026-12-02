/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mail, Phone, MapPin, Sparkles, Heart } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const Footer: React.FC = React.memo(() => {
  const { navigateTo, footerConfig } = useStore();

  // Clean and sanitize any legacy Firestore or localStorage data
  const rawCopyright = footerConfig.copyright || `© ${new Date().getFullYear()} نيو فون (بوابة العراق لشحن الخدمات الرقمية). جميع الحقوق محفوظة.`;
  const cleanCopyright = rawCopyright
    .replace(/بومة\s*ستور/g, 'نيو فون')
    .replace(/بومة/g, 'نيو فون')
    .replace(/Buma\s*Store/gi, 'New Phone')
    .replace(/Buma/gi, 'New Phone');

  const rawSignature = footerConfig.signature || 'دكتور حمد';
  const cleanSignature = (!rawSignature || rawSignature.includes('بومة') || rawSignature.includes('Buma') || rawSignature === 'نيو فون الرئيسي' || rawSignature === 'الدكتور حمد')
    ? 'دكتور حمد'
    : rawSignature;

  const cleanServicesTitle = (footerConfig.servicesTitle && footerConfig.servicesTitle !== 'استشارات ومشاريع')
    ? footerConfig.servicesTitle
    : 'أقسام المنصة';

  const cleanServicesText1 = (footerConfig.servicesText1 && footerConfig.servicesText1 !== 'برمجة وتطوير أوتوماتيكي')
    ? footerConfig.servicesText1
    : 'صيانة الهواتف واستبدال القطع';

  const cleanServicesText2 = (footerConfig.servicesText2 && footerConfig.servicesText2 !== 'الترويج الرقمي والتسويق')
    ? footerConfig.servicesText2
    : 'برمجة وسوفتوير وفك الشفرات';

  const cleanServicesText3 = (footerConfig.servicesText3 && footerConfig.servicesText3 !== 'تصميم الهويات الاحترافية')
    ? footerConfig.servicesText3
    : 'العملات الرقمية والمحافظ';

  const cleanServicesText4 = (footerConfig.servicesText4 && footerConfig.servicesText4 !== 'توصيل مستلزمات الألعاب')
    ? footerConfig.servicesText4
    : 'شحن ألعاب الموبايل والكونسل';

  const cleanEmail = (!footerConfig.email || footerConfig.email.includes('bumastore') || footerConfig.email.includes('buma'))
    ? 'support@newphone.com'
    : footerConfig.email;

  const cleanPhone = (!footerConfig.phone || footerConfig.phone === '07748787001')
    ? '+964 770 000 0000'
    : footerConfig.phone;

  const cleanAddress = (!footerConfig.address || footerConfig.address.includes('ميسان'))
    ? 'العراق - بغداد / شارع فلسطين'
    : footerConfig.address;

  return (
    <footer className="bg-[#180208]/95 backdrop-blur-sm border-t border-rose-900/30 text-rose-100/80 pt-7 pb-4 text-right">
      <div className="max-w-6xl mx-auto px-3 sm:px-5 lg:px-6">
        
        {/* Main grid columns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-5 pb-5 border-b border-rose-900/20">
          {/* Quick links Col */}
          <div>
            <h4 className="font-bold text-white text-xs sm:text-sm mb-2.5 border-r-2 border-rose-500 pr-2">
              {footerConfig.quickLinksTitle || 'الروابط السريعة'}
            </h4>
            <ul className="space-y-1.5 text-[11px] sm:text-xs">
              <li>
                <button onClick={() => navigateTo('home')} className="hover:text-amber-400 font-medium transition-colors">
                  {footerConfig.quickLinksText1 || 'الصفحة الرئيسية'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('category', 'phone_maintenance')} className="hover:text-amber-400 font-medium transition-colors">
                  {footerConfig.quickLinksText2 || 'صيانة وتبديل شاشات 🛠️'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('category', 'phone_software')} className="hover:text-amber-400 font-medium transition-colors">
                  {footerConfig.quickLinksText3 || 'برمجة وتفليش الهواتف ⚡'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('category', 'currency')} className="hover:text-amber-400 font-medium transition-colors">
                  {footerConfig.quickLinksText4 || 'شحن العملات الرقمية USDT 🪙'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('category', 'applications')} className="hover:text-amber-400 font-medium transition-colors">
                  {footerConfig.quickLinksText5 || 'تطبيقات بريميوم واشتراكات'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('history')} className="hover:text-amber-400 font-medium transition-colors">
                  {footerConfig.quickLinksText6 || 'تتبع طلباتي الحالية'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('contact')} className="text-teal-400 hover:text-amber-400 font-extrabold transition-colors">
                  تواصل معنا الرسمية 📞
                </button>
              </li>
            </ul>
          </div>

          {/* Services Col */}
          <div>
            <h4 className="font-bold text-white text-xs sm:text-sm mb-2.5 border-r-2 border-rose-500 pr-2">
              {cleanServicesTitle}
            </h4>
            <ul className="space-y-1.5 text-[11px] sm:text-xs">
              <li>
                <button onClick={() => navigateTo('category', 'phone_maintenance')} className="hover:text-amber-400 font-medium transition-colors">
                  {cleanServicesText1}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('category', 'phone_software')} className="hover:text-amber-400 font-medium transition-colors">
                  {cleanServicesText2}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('category', 'currency')} className="hover:text-amber-400 font-medium transition-colors">
                  {cleanServicesText3}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('category', 'mobile_games')} className="hover:text-amber-400 font-medium transition-colors">
                  {cleanServicesText4}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact details */}
          <div className="space-y-2 text-[11px] sm:text-xs text-rose-200/70">
            <h4 className="font-bold text-white text-xs sm:text-sm mb-2.5 border-r-2 border-rose-500 pr-2">خدمة العملاء والدعم</h4>
            <div className="flex items-center gap-2">
              <Phone size={13} className="text-rose-400" />
              <span>{cleanPhone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={13} className="text-rose-400" />
              <span>{cleanEmail}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={13} className="text-rose-400" />
              <span>{cleanAddress}</span>
            </div>
            <div className="pt-1.5">
              <p className="font-bold text-white text-[10px] sm:text-[11px] mb-1">نقبل وسائل الدفع المحلية الكبرى:</p>
              <div className="flex flex-wrap gap-1">
                <span className="px-1.5 py-0.5 bg-rose-950/60 text-[9px] text-amber-400 rounded font-semibold border border-rose-500/20">زين كاش (ZainCash)</span>
                <span className="px-1.5 py-0.5 bg-rose-950/60 text-[9px] text-teal-400 rounded font-semibold border border-rose-500/20">آسيا حوالة</span>
                <span className="px-1.5 py-0.5 bg-rose-950/60 text-[9px] text-rose-300 rounded font-semibold border border-rose-500/20">كي كارد Qi</span>
                <span className="px-1.5 py-0.5 bg-rose-950/60 text-[9px] text-yellow-400 rounded font-semibold border border-rose-500/20">USDT تيثر</span>
              </div>
            </div>
          </div>

        </div>

        {/* Copy terms */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 text-rose-300/60 text-[11px] text-center border-t border-rose-900/30 pt-4">
          <p>{cleanCopyright}</p>
          <div className="flex items-center gap-1.5 justify-center">
            <span>صُنع بحب بواسطة</span>
            <Heart size={12} className="text-rose-500 fill-rose-500" />
            <span className="text-amber-400 font-bold">{cleanSignature}</span>
          </div>
        </div>

      </div>
    </footer>
  );
});
