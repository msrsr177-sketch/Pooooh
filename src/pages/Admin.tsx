/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Tv, 
  Bell, 
  Plus, 
  Trash2, 
  DollarSign, 
  Check, 
  RefreshCw, 
  Image, 
  FileText, 
  Tag, 
  Flame, 
  Sparkles,
  ArrowRight,
  ShieldAlert,
  AlertTriangle,
  X,
  Upload,
  Download,
  Layers,
  ChevronLeft,
  Settings,
  Phone,
  Send,
  MessageCircle,
  Instagram,
  Store,
  Percent,
  TrendingUp,
  Users,
  Search,
  Crown,
  Mail,
  MapPin,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  Youtube,
  Share2,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { useStore, isAdminEmail } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { Product, AdBanner, NotificationItem, CategoryOrderItem, FooterConfig, InvestorStore, ContactChannel } from '../types';
import { SUBCATEGORIES_LABELS } from '../utils/data';
import { Order } from '../types';
import { AdminLuckyWheelManagement } from '../components/admin/AdminLuckyWheelManagement';
import { AdminAnalyticsTab } from '../components/admin/AdminAnalyticsTab';
import { AdminUserInboxTab } from '../components/admin/AdminUserInboxTab';
import { formatNotificationTime } from '../utils/notificationsHelper';

const AdminOrdersFilterAndList: React.FC<{
  orders: Order[];
  updateOrderStatus: (orderId: string, status: any) => Promise<boolean>;
  deleteOrder: (orderId: string) => Promise<boolean>;
  showToast: (msg: string) => void;
}> = ({ orders, updateOrderStatus, deleteOrder, showToast }) => {
  const [searchInputValue, setSearchInputValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'PROCESSING' | 'CHARGING' | 'COMPLETED' | 'FAILED'>('ALL');
  const [deleteOrderIdConfirm, setDeleteOrderIdConfirm] = useState<string | null>(null);

  // Debounced search term updater for improved list filtering performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInputValue);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInputValue]);

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerPhone.includes(searchTerm) ||
      (order.customerEmail && order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (statusFilter === 'ALL') return matchSearch;
    return matchSearch && order.status === statusFilter;
  });

  return (
    <div className="space-y-4 text-right">
      {/* Search and filter toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <input
          type="text"
          placeholder="ابحث بـرقم الطلب، اسم العميل، الهاتف أو البريد... 🔍"
          value={searchInputValue}
          onChange={(e) => setSearchInputValue(e.target.value)}
          className="bg-[#030617]/90 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 w-full outline-none focus:border-amber-500 transition-all font-semibold"
        />

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e: any) => setStatusFilter(e.target.value)}
            className="bg-[#030617]/90 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-300 outline-none focus:border-amber-500 transition-all font-bold w-full cursor-pointer"
          >
            <option value="ALL">كل حالات طلبات الشحن 🌐</option>
            <option value="PENDING">جديد / معلق 📝 (PENDING)</option>
            <option value="PROCESSING">جاري التحقق / فحص المعطيات 🔍 (PROCESSING)</option>
            <option value="CHARGING">جاري الشحن التلقائي التراكمي 🤖 (CHARGING)</option>
            <option value="COMPLETED">مكتمل بنجاح ✨ (COMPLETED)</option>
            <option value="FAILED">مرفوض / فشل الطلب ❌ (FAILED)</option>
          </select>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-[#090e2d]/60 border border-dashed border-white/10 rounded-3xl space-y-2">
          <p className="text-xs text-slate-400 font-extrabold">لا توجد طلبات تطابق معايير الفلترة الحالية 📱</p>
          <p className="text-[10px] text-slate-500">جرب البحث بكلمات أخرى أو تغيير فلتر الحالات الحالية.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div 
              key={order.id} 
              className="bg-[#090e23]/40 border border-white/5 hover:border-amber-500/20 transition-all duration-300 rounded-3xl p-5 sm:p-6 space-y-4"
            >
              {/* Card Title Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-white/5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap text-right">
                    <span className="text-xs text-slate-400 font-extrabold">كود الطلب:</span>
                    <span className="text-xs font-mono font-black text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg select-all">
                      {order.id}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(order.date).toLocaleDateString()} at {new Date(order.date).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-350">
                     العميل: <span className="font-extrabold text-white">{order.customerName}</span>
                     {" | "}
                     هاتف: <span className="font-mono text-amber-500 select-all font-bold">{order.customerPhone}</span>
                     {order.customerEmail && ` | بريد: ${order.customerEmail}`}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between">
                  <span className="text-[10px] text-slate-400 block sm:hidden">تحديث الحالة:</span>
                  <select
                    value={order.status}
                    onChange={async (e) => {
                      const nextStatus = e.target.value as any;
                      const ok = await updateOrderStatus(order.id, nextStatus);
                      if (ok) {
                        showToast(`تم تغيير وتخزين حالة الطلب ${order.id} بنجاح! 🎉`);
                      }
                    }}
                    className={`text-[11px] font-black px-2.5 py-1.5 rounded-xl border cursor-pointer outline-none transition-all ${
                      order.status === 'PENDING' ? 'bg-amber-500/15 text-amber-400 border-amber-500/35' :
                      order.status === 'PROCESSING' ? 'bg-blue-500/15 text-blue-400 border-blue-500/35' :
                      order.status === 'CHARGING' ? 'bg-violet-500/15 text-violet-400 border-violet-500/35' :
                      order.status === 'COMPLETED' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35' :
                      'bg-rose-500/15 text-rose-450 border-rose-500/35'
                    }`}
                  >
                    <option className="bg-[#05081a] text-amber-400" value="PENDING">معلق PENDING 📝</option>
                    <option className="bg-[#05081a] text-blue-400" value="PROCESSING">فحص آيدي PROCESSING 🔍</option>
                    <option className="bg-[#05081a] text-violet-400" value="CHARGING">شحن تراكمي CHARGING 🤖</option>
                    <option className="bg-[#05081a] text-emerald-400" value="COMPLETED">مكتمل بنجاح COMPLETED ✨</option>
                    <option className="bg-[#05081a] text-rose-450" value="FAILED">مرفوض/فشل FAILED ❌</option>
                  </select>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-extrabold block">عناصر الشحن والخدمات المطلوبة:</span>
                <div className="space-y-2 bg-black/20 rounded-2xl p-3 border border-white/5 divide-y divide-white/5">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 py-2 text-xs first:pt-0 last:pb-0">
                      <img 
                        src={item.product.image} 
                        alt={item.product.name}
                        loading="lazy"
                        decoding="async"
                        className="w-10 h-10 object-cover rounded-lg flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-extrabold text-[12px] text-white flex justify-between items-center">
                          <span>{item.product.name}</span>
                          <span className="text-[11px] font-sans text-amber-500">{(item.product.price * item.quantity).toLocaleString()} د.ع</span>
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">الباقة الأساسية | الكمية: {item.quantity}</p>
                        
                        {/* Custom Input Fields (e.g., Player ID / Account Username) */}
                        {item.customFields && Object.keys(item.customFields).length > 0 && (
                          <div className="mt-1.5 p-2 bg-amber-500/5 rounded-lg border border-amber-500/10 text-[10px] text-amber-400 select-all space-y-1">
                            <span className="font-extrabold text-slate-400 block">معطيات اللاعب المستحق الشحن 👤:</span>
                            <div className="font-mono flex flex-wrap gap-x-4 gap-y-1">
                              {Object.entries(item.customFields).map(([key, val]) => (
                                <div key={key} className="flex items-center gap-1">
                                  <span className="text-slate-500 font-bold">{key}:</span>
                                  <span className="text-white font-extrabold mr-1">{val}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Control bottom row */}
              <div className="flex justify-between items-center text-xs pt-1">
                <div>
                  <span className="text-[10px] text-slate-400">القيمة الإجمالية للطلب: </span>
                  <span className="font-black text-amber-500 font-sans tracking-wide">{order.totalPrice.toLocaleString()} د.ع</span>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteOrderIdConfirm(order.id)}
                  className="px-3.5 py-1.5 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500 text-rose-400 hover:text-white transition-all text-[11px] font-extrabold rounded-xl cursor-pointer"
                >
                  حذف الفاتورة نهائياً 🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Premium Glassmorphic Confirmation Modal */}
      {deleteOrderIdConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in" dir="rtl">
          <div className="bg-[#0f1535] border border-rose-500/30 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-sm font-black text-rose-400 flex items-center gap-2">
              ⚠️ تحذير: حذف الفاتورة نهائياً
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-semibold">
              هل أنت متأكد من رغبتك في حذف طلب الشحن رقم <span className="font-mono text-amber-400 font-black">{deleteOrderIdConfirm}</span> نهائياً؟
              لا يمكن التراجع عن هذا الإجراء وسيتم شطب المعطيات بشكل دائم.
            </p>
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setDeleteOrderIdConfirm(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                إلغاء الأمر 🚫
              </button>
              <button
                onClick={async () => {
                  const idToDel = deleteOrderIdConfirm;
                  setDeleteOrderIdConfirm(null);
                  const ok = await deleteOrder(idToDel);
                  if (ok) {
                    showToast(`تم حذف الطلب وتطهير بياناته بنجاح! 🗑️`);
                  }
                }}
                className="px-4 py-2 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-rose-500/10 cursor-pointer"
              >
                تأكيد الحذف النهائي 🗑️
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Admin: React.FC = () => {
  const { currentUser } = useAuth();
  const { 
    products, 
    adBanners, 
    notifications,
    categoriesOrder,
    updateProductPrice, 
    updateProduct,
    customSubcategoryLabels,
    updateSubcategoryLabel,
    updateCategoriesOrder,
    addProduct, 
    deleteProduct, 
    applyDiscount,
    removeDiscount,
    updateBanner, 
    addBanner, 
    deleteBanner,
    addNotification, 
    deleteNotification,
    resetStoreToDefault,
    navigateTo,
    footerConfig,
    updateFooterConfig,
    featuredAdProductId,
    updateFeaturedAdProductId,
    clearProducts,
    orders,
    updateOrderStatus,
    deleteOrder
  } = useStore();

  // Helper to extract already existing subcategories for a given main category (preconfigured & product-assigned)
  const getExistingSubcategories = (catId: string) => {
    if (!catId) return [];
    const subs = new Set<string>();
    
    // 1. Add configured subcategories from categoriesOrder
    const configCat = categoriesOrder.find(cat => cat.id === catId);
    if (configCat && configCat.subs) {
      configCat.subs.forEach(s => {
        if (s && s.trim()) {
          subs.add(s.trim());
        }
      });
    }

    // 2. Add subcategories currently associated with products
    products.forEach((p) => {
      if (p.category === catId && p.subcategory && p.subcategory.trim()) {
        subs.add(p.subcategory.trim());
      }
    });
    return Array.from(subs);
  };

  type AdminTabKey = 
    | 'analytics' 
    | 'products' 
    | 'discounts' 
    | 'manage_all' 
    | 'categories' 
    | 'quick_tabs' 
    | 'lucky_wheel' 
    | 'orders' 
    | 'stores' 
    | 'banners' 
    | 'notifications' 
    | 'user_inbox'
    | 'contact'
    | 'footer' 
    | 'reset';

  const [activeTab, setActiveTab] = useState<AdminTabKey>('analytics');
  const [adminTabGroup, setAdminTabGroup] = useState<string>('all');
  const [adminTabSearch, setAdminTabSearch] = useState<string>('');
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const [showClearProductsConfirm, setShowClearProductsConfirm] = useState(false);

  // Investor stores management states
  const { investorStores, addInvestorStore, updateInvestorStore, deleteInvestorStore } = useStore();
  const [adminStoreName, setAdminStoreName] = useState('');
  const [adminStoreOwner, setAdminStoreOwner] = useState('');
  const [adminStoreDesc, setAdminStoreDesc] = useState('');
  const [adminStoreImage, setAdminStoreImage] = useState('');
  const [adminStoreTelegram, setAdminStoreTelegram] = useState('');
  const [adminStoreWhatsapp, setAdminStoreWhatsapp] = useState('');
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);

  // Footer editor state
  const [footerPhone, setFooterPhone] = useState('');
  const [footerEmail, setFooterEmail] = useState('');
  const [footerAddress, setFooterAddress] = useState('');
  const [footerCopyright, setFooterCopyright] = useState('');
  const [footerSignature, setFooterSignature] = useState('');
  
  // Custom links and section titles state
  const [quickLinksTitle, setQuickLinksTitle] = useState('');
  const [servicesTitle, setServicesTitle] = useState('');
  const [quickLinksText1, setQuickLinksText1] = useState('');
  const [quickLinksText2, setQuickLinksText2] = useState('');
  const [quickLinksText3, setQuickLinksText3] = useState('');
  const [quickLinksText4, setQuickLinksText4] = useState('');
  const [quickLinksText5, setQuickLinksText5] = useState('');
  const [quickLinksText6, setQuickLinksText6] = useState('');
  const [servicesText1, setServicesText1] = useState('');
  const [servicesText2, setServicesText2] = useState('');
  const [servicesText3, setServicesText3] = useState('');
  const [servicesText4, setServicesText4] = useState('');

  // Contact Us Page Customization States
  const [contactTitle, setContactTitle] = useState('');
  const [contactDesc, setContactDesc] = useState('');
  
  const [telegramLink, setTelegramLink] = useState('');
  const [telegramTag, setTelegramTag] = useState('');
  const [telegramDesc, setTelegramDesc] = useState('');
  const [telegramActionText, setTelegramActionText] = useState('');
  
  const [whatsappLink, setWhatsappLink] = useState('');
  const [whatsappTag, setWhatsappTag] = useState('');
  const [whatsappDesc, setWhatsappDesc] = useState('');
  const [whatsappActionText, setWhatsappActionText] = useState('');
  
  const [instagramLink, setInstagramLink] = useState('');
  const [instagramTag, setInstagramTag] = useState('');
  const [instagramDesc, setInstagramDesc] = useState('');
  const [instagramActionText, setInstagramActionText] = useState('');
  
  const [phoneLink, setPhoneLink] = useState('');
  const [phoneTag, setPhoneTag] = useState('');
  const [phoneDesc, setPhoneDesc] = useState('');
  const [phoneActionText, setPhoneActionText] = useState('');
  
  const [workHoursDesc, setWorkHoursDesc] = useState('');
  const [securityNotice, setSecurityNotice] = useState('');

  // Custom Extra Contact Channels & Programs
  const [customContactChannels, setCustomContactChannels] = useState<ContactChannel[]>([]);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelLink, setNewChannelLink] = useState('');
  const [newChannelTag, setNewChannelTag] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');
  const [newChannelActionText, setNewChannelActionText] = useState('زيارة البرنامج');
  const [newChannelIcon, setNewChannelIcon] = useState('Globe');
  const [newChannelColor, setNewChannelColor] = useState('from-purple-500 to-indigo-600');
  const [showAddChannelForm, setShowAddChannelForm] = useState(false);

  // 5 Customizable Quick Tabs Customization States
  const [tab1Name, setTab1Name] = useState('');
  const [tab1CatId, setTab1CatId] = useState('');
  const [tab1SubId, setTab1SubId] = useState('');
  const [tab1Icon, setTab1Icon] = useState('');

  const [tab2Name, setTab2Name] = useState('');
  const [tab2CatId, setTab2CatId] = useState('');
  const [tab2SubId, setTab2SubId] = useState('');
  const [tab2Icon, setTab2Icon] = useState('');

  const [tab3Name, setTab3Name] = useState('');
  const [tab3CatId, setTab3CatId] = useState('');
  const [tab3SubId, setTab3SubId] = useState('');
  const [tab3Icon, setTab3Icon] = useState('');

  const [tab4Name, setTab4Name] = useState('');
  const [tab4CatId, setTab4CatId] = useState('');
  const [tab4SubId, setTab4SubId] = useState('');
  const [tab4Icon, setTab4Icon] = useState('');

  const [tab5Name, setTab5Name] = useState('');
  const [tab5CatId, setTab5CatId] = useState('');
  const [tab5SubId, setTab5SubId] = useState('');
  const [tab5Icon, setTab5Icon] = useState('');

  React.useEffect(() => {
    if (footerConfig) {
      setFooterPhone(footerConfig.phone || '');
      setFooterEmail(footerConfig.email || '');
      setFooterAddress(footerConfig.address || '');
      setFooterCopyright(footerConfig.copyright || '');
      setFooterSignature(footerConfig.signature || '');
      
      setQuickLinksTitle(footerConfig.quickLinksTitle || 'الروابط السريعة');
      setServicesTitle(footerConfig.servicesTitle || 'استشارات ومشاريع');
      setQuickLinksText1(footerConfig.quickLinksText1 || 'الصفحة الرئيسية');
      setQuickLinksText2(footerConfig.quickLinksText2 || 'شحن ألعاب الموبايل 📱');
      setQuickLinksText3(footerConfig.quickLinksText3 || 'بطاقات ألعاب كونسول 🎮');
      setQuickLinksText4(footerConfig.quickLinksText4 || 'العملات والبطاقات الرقمية');
      setQuickLinksText5(footerConfig.quickLinksText5 || 'تطبيقات بريميوم واشتراكات');
      setQuickLinksText6(footerConfig.quickLinksText6 || 'تتبع طلباتي الحالية');
      setServicesText1(footerConfig.servicesText1 || 'شحن الألعاب الفوري');
      setServicesText2(footerConfig.servicesText2 || 'العملات الرقمية والكروت');
      setServicesText3(footerConfig.servicesText3 || 'السوشيال ميديا وتكبير الحسابات');
      setServicesText4(footerConfig.servicesText4 || 'توصيل مستلزمات الألعاب');

      setContactTitle(footerConfig.contactTitle || 'تواصل معنا - صفحات نيو فون الرسمية 📞');
      setContactDesc(footerConfig.contactDesc || 'يسعدنا دائماً تواصلكم معنا! نوظف في نيو فون فريقاً احترافياً متكاملاً للإجابة المباشرة والتحقق الفوري من جميع استفسارات العملاء على مدار الـ 24 ساعة عبر المنصات الرسمية المعتمدة أدناه.');
      
      setTelegramLink(footerConfig.telegramLink || 'https://t.me/newphone_iq');
      setTelegramTag(footerConfig.telegramTag || '@newphone_iq');
      setTelegramDesc(footerConfig.telegramDesc || 'قناتنا الرسمية لنشر العروض الحصرية، الخصومات الكبرى، شدات وتوزيع الهدايا اليومية.');
      setTelegramActionText(footerConfig.telegramActionText || 'اشترك بالقناة الرسمية ');
      
      setWhatsappLink(footerConfig.whatsappLink || 'https://wa.me/9647700000000');
      setWhatsappTag(footerConfig.whatsappTag || '+964 770 000 0000');
      setWhatsappDesc(footerConfig.whatsappDesc || 'فريق خدمة عملاء متكامل متصل على مدار الساعة للرد على استفساراتكم وحل مشاكل التسليم.');
      setWhatsappActionText(footerConfig.whatsappActionText || 'تحدث معنا على الواتساب');
      
      setInstagramLink(footerConfig.instagramLink || 'https://instagram.com/newphone_iq');
      setInstagramTag(footerConfig.instagramTag || '@newphone_iq');
      setInstagramDesc(footerConfig.instagramDesc || 'تغطيات حية، قصص الفائزين، منشورات المسابقات الأسبوعية، وفيديوهات شرح التحديثات.');
      setInstagramActionText(footerConfig.instagramActionText || 'تابعنا على إنستغرام');
      
      setPhoneLink(footerConfig.phoneLink || '+964 770 000 0000');
      setPhoneTag(footerConfig.phoneTag || '+964 770 000 0000');
      setPhoneDesc(footerConfig.phoneDesc || 'تواصل مباشر مع وكلاء مبيعات نيو فون المسجلين للاستفسار عن صفقات التجزئة والجملة.');
      setPhoneActionText(footerConfig.phoneActionText || 'اتصال مباشر فوري');
      
      setWorkHoursDesc(footerConfig.workHoursDesc || 'الرد التلقائي للشحن: يعمل 24 ساعة / 7 أيام.\nفحص المعطيات والدعم الفني: من 9:00 صباحاً إلى 2:00 بعد منتصف الليل.');
      setSecurityNotice(footerConfig.securityNotice || 'ملاحظة أمنية: لا تقدم معلومات حساباتك الشخصية أو كلمات المرور لأي شخص يدعي أنه ممثل لمتجرنا.');
      setCustomContactChannels(footerConfig.customContactChannels || []);

      setTab1Name(footerConfig.tab1_name || 'ألعاب الموبايل');
      setTab1CatId(footerConfig.tab1_catId || 'mobile_games');
      setTab1SubId(footerConfig.tab1_subId || '');
      setTab1Icon(footerConfig.tab1_icon || 'Gamepad');

      setTab2Name(footerConfig.tab2_name || 'العملات الرقمية');
      setTab2CatId(footerConfig.tab2_catId || 'currency');
      setTab2SubId(footerConfig.tab2_subId || '');
      setTab2Icon(footerConfig.tab2_icon || 'Coins');

      setTab3Name(footerConfig.tab3_name || 'تطبيقات بريميوم');
      setTab3CatId(footerConfig.tab3_catId || 'applications');
      setTab3SubId(footerConfig.tab3_subId || '');
      setTab3Icon(footerConfig.tab3_icon || 'Smartphone');

      setTab4Name(footerConfig.tab4_name || 'ألعاب كونسل');
      setTab4CatId(footerConfig.tab4_catId || 'console_games');
      setTab4SubId(footerConfig.tab4_subId || '');
      setTab4Icon(footerConfig.tab4_icon || 'Tv');

      setTab5Name(footerConfig.tab5_name || 'السوشيل ميديا');
      setTab5CatId(footerConfig.tab5_catId || 'social_media');
      setTab5SubId(footerConfig.tab5_subId || '');
      setTab5Icon(footerConfig.tab5_icon || 'Share2');
    }
  }, [footerConfig]);

  // Custom Confirmation Modal state
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const requestConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmConfig({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmConfig(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleUpdateFooter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !isAdminEmail(currentUser.email)) {
      setErrorAlert('عذراً! أنت لا تملك صلاحية تعديل المتجر.');
      return;
    }
    const payload: FooterConfig = {
      phone: footerPhone,
      email: footerEmail,
      address: footerAddress,
      copyright: footerCopyright,
      signature: footerSignature,
      quickLinksTitle,
      servicesTitle,
      quickLinksText1,
      quickLinksText2,
      quickLinksText3,
      quickLinksText4,
      quickLinksText5,
      quickLinksText6,
      servicesText1,
      servicesText2,
      servicesText3,
      servicesText4,
      contactTitle,
      contactDesc,
      telegramLink,
      telegramTag,
      telegramDesc,
      telegramActionText,
      whatsappLink,
      whatsappTag,
      whatsappDesc,
      whatsappActionText,
      instagramLink,
      instagramTag,
      instagramDesc,
      instagramActionText,
      phoneLink,
      phoneTag,
      phoneDesc,
      phoneActionText,
      workHoursDesc,
      securityNotice,
      tab1_name: tab1Name,
      tab1_catId: tab1CatId,
      tab1_subId: tab1SubId,
      tab1_icon: tab1Icon,
      tab2_name: tab2Name,
      tab2_catId: tab2CatId,
      tab2_subId: tab2SubId,
      tab2_icon: tab2Icon,
      tab3_name: tab3Name,
      tab3_catId: tab3CatId,
      tab3_subId: tab3SubId,
      tab3_icon: tab3Icon,
      tab4_name: tab4Name,
      tab4_catId: tab4CatId,
      tab4_subId: tab4SubId,
      tab4_icon: tab4Icon,
      tab5_name: tab5Name,
      tab5_catId: tab5CatId,
      tab5_subId: tab5SubId,
      tab5_icon: tab5Icon
    };
    const success = await updateFooterConfig(payload);
    if (success) {
      setSuccessToast('تم تحديث بيانات تذييل المتجر بنجاح وبشكل فوري! 🎉');
      setTimeout(() => setSuccessToast(null), 3000);
    } else {
      setErrorAlert('فشل تحديث البيانات. يرجى محاولة الاتصال مجدداً بالإنترنت.');
    }
  };

  const handleUpdateContactUs = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentUser || !isAdminEmail(currentUser.email)) {
      setErrorAlert('عذراً! أنت لا تملك صلاحية تعديل المتجر.');
      return;
    }
    const payload: FooterConfig = {
      ...footerConfig,
      phone: phoneLink || footerPhone || footerConfig.phone,
      email: footerEmail || footerConfig.email,
      address: footerAddress || footerConfig.address,
      copyright: footerCopyright || footerConfig.copyright,
      signature: footerSignature || footerConfig.signature,
      contactTitle,
      contactDesc,
      telegramLink,
      telegramTag,
      telegramDesc,
      telegramActionText,
      whatsappLink,
      whatsappTag,
      whatsappDesc,
      whatsappActionText,
      instagramLink,
      instagramTag,
      instagramDesc,
      instagramActionText,
      phoneLink,
      phoneTag,
      phoneDesc,
      phoneActionText,
      customContactChannels,
      workHoursDesc,
      securityNotice
    };
    const success = await updateFooterConfig(payload);
    if (success) {
      setSuccessToast('تم حفظ وتحديث روابط وبرامج تواصل معنا بنجاح! 📞✨');
      setTimeout(() => setSuccessToast(null), 3500);
    } else {
      setErrorAlert('فشل تحديث البيانات. يرجى محاولة الاتصال مجدداً بالإنترنت.');
    }
  };

  const handleAddCustomChannel = () => {
    if (!newChannelName.trim() || !newChannelLink.trim()) {
      setErrorAlert('يرجى كتابة اسم البرنامج والرابط على الأقل.');
      return;
    }
    const newChan: ContactChannel = {
      id: `chan_${Date.now()}`,
      name: newChannelName.trim(),
      link: newChannelLink.trim(),
      tag: newChannelTag.trim() || newChannelName.trim(),
      desc: newChannelDesc.trim() || 'تواصل معنا عبر منصتنا الرسمية',
      actionText: newChannelActionText.trim() || 'زيارة البرنامج',
      icon: newChannelIcon,
      color: newChannelColor,
      enabled: true
    };
    setCustomContactChannels(prev => [...prev, newChan]);
    setNewChannelName('');
    setNewChannelLink('');
    setNewChannelTag('');
    setNewChannelDesc('');
    setNewChannelActionText('زيارة البرنامج');
    setShowAddChannelForm(false);
    setSuccessToast('تمت إضافة البرنامج بنجاح! اضغط على حفظ التعديلات سحابياً لتثبيته. 💾');
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const handleRemoveCustomChannel = (id: string) => {
    setCustomContactChannels(prev => prev.filter(c => c.id !== id));
  };

  const handleToggleCustomChannel = (id: string) => {
    setCustomContactChannels(prev => prev.map(c => c.id === id ? { ...c, enabled: c.enabled === false ? true : false } : c));
  };

  // States for Editing/Adding Products
  const [editPriceId, setEditPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<string>('');
  
  // Format numbers with commas automatically
  const formatNumberWithCommas = (value: string) => {
    const cleanValue = value.replace(/\D/g, '');
    if (!cleanValue) return '';
    return Number(cleanValue).toLocaleString('en-US');
  };

  const [priceInputVal, setPriceInputVal] = useState<string>('');
  const [customSubEnabled, setCustomSubEnabled] = useState<boolean>(false);

  // Discount fields for New Product
  const [newProductHasDiscount, setNewProductHasDiscount] = useState<boolean>(false);
  const [newProductOriginalPriceVal, setNewProductOriginalPriceVal] = useState<string>('');
  const [newProductDiscountPercent, setNewProductDiscountPercent] = useState<number | ''>('');
  const [newProductDiscountBadge, setNewProductDiscountBadge] = useState<string>('');

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    category: 'console_games',
    subcategory: '',
    price: 0,
    currency: 'د.ع',
    description: '',
    image: 'https://picsum.photos/seed/new_game/400/300',
    features: ['شحن مباشر وفوري', 'ضمان كامل للمنتج'],
    requiresFields: ['player_id'],
    displayStyle: 'standard',
    salesIcon: '🪙',
    storeId: ''
  });

  // State for Manage All Tab (تعديل منتجات أو أقسام)
  const [selectedProductToEdit, setSelectedProductToEdit] = useState<Product | null>(null);
  const [editProdName, setEditProdName] = useState('');
  const [editProdCategory, setEditProdCategory] = useState('');
  const [editProdSubcategory, setEditProdSubcategory] = useState('');
  const [editProdPriceVal, setEditProdPriceVal] = useState('');
  const [editProdPrice, setEditProdPrice] = useState('');
  const [editPriceValue, setEditPriceValue] = useState<number | undefined>(undefined);
  const [translateSubcId, setTranslateSubcId] = useState('');
  const [translateSubcLabel, setTranslateSubcLabel] = useState('');
  const [editProdCurrency, setEditProdCurrency] = useState('د.ع');
  const [editProdDescription, setEditProdDescription] = useState('');
  const [editProdImage, setEditProdImage] = useState('');
  const [editProdIsHot, setEditProdIsHot] = useState(false);
  const [editProdRequiresFields, setEditProdRequiresFields] = useState<string[]>([]);
  const [editProdFeatures, setEditProdFeatures] = useState<string[]>([]);
  const [editProdDisplayStyle, setEditProdDisplayStyle] = useState<'standard' | 'glass' | 'image_only' | 'neon_vip'>('standard');
  const [editProdSalesIcon, setEditProdSalesIcon] = useState<string>('🪙');
  const [editProdType, setEditProdType] = useState<string>('');
  const [editProdStoreId, setEditProdStoreId] = useState<string>('');
  const [customSubEnabledEdit, setCustomSubEnabledEdit] = useState<boolean>(false);

  // Discount fields for Edit Product
  const [editProdHasDiscount, setEditProdHasDiscount] = useState<boolean>(false);
  const [editProdOriginalPriceVal, setEditProdOriginalPriceVal] = useState<string>('');
  const [editProdDiscountPercent, setEditProdDiscountPercent] = useState<number | ''>('');
  const [editProdDiscountBadge, setEditProdDiscountBadge] = useState<string>('');

  // States for dedicated Discounts Tab
  const [discountSelectedProductId, setDiscountSelectedProductId] = useState<string>('');
  const [discountOriginalPriceVal, setDiscountOriginalPriceVal] = useState<string>('');
  const [discountNewPriceVal, setDiscountNewPriceVal] = useState<string>('');
  const [discountPercentVal, setDiscountPercentVal] = useState<number | ''>('');
  const [discountBadgeVal, setDiscountBadgeVal] = useState<string>('');
  const [discountSearchQuery, setDiscountSearchQuery] = useState<string>('');

  // State for custom subcategories labels editing
  const [selectedSubcatKey, setSelectedSubcatKey] = useState<string>('');
  const [customLabelInput, setCustomLabelInput] = useState('');
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [newFieldInput, setNewFieldInput] = useState('');

  // States for Category Management Panel
  const [newCatId, setNewCatId] = useState('');
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatHasSub, setNewCatHasSub] = useState(false);
  const [newCatSubs, setNewCatSubs] = useState('');

  // States for Subcategory (Branch) Creation Panel
  const [newSubcTargetType, setNewSubcTargetType] = useState<'existing' | 'new'>('existing');
  const [newSubcParentCatId, setNewSubcParentCatId] = useState('');
  const [newSubcNewParentCatId, setNewSubcNewParentCatId] = useState('');
  const [newSubcNewParentCatLabel, setNewSubcNewParentCatLabel] = useState('');
  const [newSubcId, setNewSubcId] = useState('');
  const [newSubcLabel, setNewSubcLabel] = useState('');
  
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatLabelInput, setEditCatLabelInput] = useState('');
  const [editCatSubsInput, setEditCatSubsInput] = useState('');
  const [editCatHasSub, setEditCatHasSub] = useState(false);

  // States for Quick Adding Product directly from a Category Branch
  const [addingProductForSub, setAddingProductForSub] = useState<{ catId: string; subId: string } | null>(null);
  const [subFormName, setSubFormName] = useState('');
  const [subFormPrice, setSubFormPrice] = useState('');
  const [subFormDetails, setSubFormDetails] = useState('');
  const [subFormStyle, setSubFormStyle] = useState<'standard' | 'glass'>('glass');
  const [subFormIcon, setSubFormIcon] = useState('🪙');
  const [subFormType, setSubFormType] = useState('');

  // States for Editing/Adding Banners (الإعلانات)
  const [editBannerId, setEditBannerId] = useState<string | null>(null);
  const [editBannerFields, setEditBannerFields] = useState<Partial<AdBanner>>({});

  const [newBanner, setNewBanner] = useState<Partial<AdBanner>>({
    title: '',
    description: '',
    image: 'https://picsum.photos/seed/slider_ad/1200/500',
    buttonText: 'تصفح العرض الآن 📱',
    categoryLink: 'console_games'
  });

  // States for Custom Broadcast Notifications
  const [newNotif, setNewNotif] = useState<Partial<NotificationItem>>({
    title: '',
    desc: '',
    badge: 'عرض خاص',
    badgeColor: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    iconType: 'discount',
    productId: '',
    category: '',
    code: ''
  });
  const [isSendingOneSignal, setIsSendingOneSignal] = useState(false);
  const [oneSignalResult, setOneSignalResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Security Gate: Verify user identity
  if (!currentUser || !isAdminEmail(currentUser.email)) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-slate-900/40 border border-rose-500/20 rounded-3xl text-center space-y-6 backdrop-blur-xl">
        <div className="inline-flex p-4 rounded-full bg-rose-500/10 text-rose-450 border border-rose-500/20">
          <ShieldAlert size={48} className="animate-pulse" />
        </div>
        <h2 className="text-2xl font-black text-rose-400">منطقة محظورة تماماً 🚫</h2>
        <p className="text-slate-350 text-sm leading-relaxed">
          نعتذر منك، لوحة تحكم نيو فون مخصصة حصرياً لمدير النظام والمسؤول المعتمد <span className="text-amber-400 font-bold font-mono">hmdhadi07@gmail.com</span>. لا تمتلك الصلاحيات الكافية لتغيير وبث البيانات.
        </p>
        <button 
          onClick={() => navigateTo('home')}
          className="glass-btn-primary font-black px-6 py-2.5 rounded-xl text-slate-950 inline-flex items-center gap-2 text-xs"
        >
          <ArrowRight size={14} />
          <span>الرجوع للرئيسية نيو فون</span>
        </button>
      </div>
    );
  }

  // Trigger positive status toast
  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // Convert uploaded image file to Data URL Base64 for local storage or remote sync without manual links
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size to show a polite reminder if image exceeds 1.2MB
    if (file.size > 1.2 * 1024 * 1024) {
      setErrorAlert("⚠️ انتبه: حجم هذه الصورة كبير جداً وقد يسبب بطئاً طفيفاً للزبائن ذوي الاتصال الضعيف. يُنصح بأن يكون مقاس الصورة أقل من 500 كيلوبايت (KB) للحفاظ على السرعة الخارقة للموقع.");
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        callback(reader.result);
        showToast('تم رفع وقراءة الصورة من جهازك بنجاح! 📸🎉');
      }
    };
    reader.readAsDataURL(file);
  };

  // 1. PRODUCTS MUTATION FUNCTIONS
  const handleSavePrice = async (id: string) => {
    const cleanPrice = tempPrice.replace(/,/g, '');
    const rate = parseFloat(cleanPrice);
    if (isNaN(rate) || rate <= 0) {
      setErrorAlert('يرجى إدخال سعر صحيح أكبر من الصفر');
      return;
    }
    const success = await updateProductPrice(id, rate);
    if (success) {
      showToast('تم تعديل سعر المنتج بنجاح وتحديثه في قواعد البيانات 🏷️');
      setEditPriceId(null);
    } else {
      setErrorAlert('حدث خطأ أثناء الاتصال بالخادم لمزامنة السعر الجديد.');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || newProduct.price <= 0 || !newProduct.description) {
      setErrorAlert('يرجى ملء جميع الحقول الإلزامية للمنتج (الاسم، السعر، الوصف)');
      return;
    }
    const slug = 'p-' + Date.now();
    const productToAdd: Product = {
      id: slug,
      name: newProduct.name,
      category: newProduct.category || 'console_games',
      subcategory: newProduct.subcategory ? newProduct.subcategory.trim().toLowerCase() : undefined,
      type: newProduct.type ? newProduct.type.trim() : undefined,
      price: Number(newProduct.price),
      originalPrice: newProductHasDiscount && newProductOriginalPriceVal ? Number(newProductOriginalPriceVal.replace(/,/g, '')) : undefined,
      discountPercent: newProductHasDiscount && newProductDiscountPercent !== '' ? Number(newProductDiscountPercent) : undefined,
      hasDiscount: newProductHasDiscount,
      discountBadge: newProductHasDiscount && newProductDiscountBadge ? newProductDiscountBadge.trim() : undefined,
      currency: newProduct.currency || 'د.ع',
      description: newProduct.description,
      image: newProduct.image || 'https://picsum.photos/seed/game/400/300',
      features: newProduct.features,
      requiresFields: newProduct.requiresFields,
      displayStyle: newProduct.displayStyle || 'standard',
      salesIcon: newProduct.salesIcon || '🪙',
      storeId: newProduct.storeId && newProduct.storeId !== '' ? newProduct.storeId : undefined
    };

    const success = await addProduct(productToAdd);
    if (success) {
      showToast('تمت إضافة المنتج الجديد للواجهة بنجاح 📱');
      setPriceInputVal('');
      setCustomSubEnabled(false);
      setNewProductHasDiscount(false);
      setNewProductOriginalPriceVal('');
      setNewProductDiscountPercent('');
      setNewProductDiscountBadge('');
      setNewProduct({
        name: '',
        category: 'console_games',
        subcategory: '',
        type: '',
        price: 0,
        currency: 'د.ع',
        description: '',
        image: 'https://picsum.photos/seed/new_game/400/300',
        features: ['شحن مباشر وفوري', 'ضمان كامل للمنتج'],
        requiresFields: ['player_id'],
        displayStyle: 'standard',
        salesIcon: '🪙',
        storeId: ''
      });
    } else {
      setErrorAlert('فشلت مزامنة المنتج الجديد مع السيرفر الفرعي.');
    }
  };

  const handleSaveQuickPrice = (prodId: string) => {
    if (editPriceValue !== undefined) {
      updateProductPrice(prodId, editPriceValue);
    }
    setEditPriceId(null);
    setEditPriceValue(undefined);
    showToast('تم تحديث سعر المنتج بنجاح! 💸');
  };

  const setCustomSubcategoryLabels = (newLabels: Record<string, string>) => {
    Object.entries(newLabels).forEach(([id, val]) => {
      updateSubcategoryLabel(id, val);
    });
  };

  const selectProductForEditingHandler = (product: Product) => {
    setSelectedProductToEdit(product);
    setEditProdName(product.name);
    setEditProdCategory(product.category);
    setEditProdSubcategory(product.subcategory || '');
    
    // Check if subcategory is custom or not present in categoriesOrder options
    const isCustomSub = product.subcategory ? !categoriesOrder.some(cat => cat.subs?.includes(product.subcategory || '')) : false;
    setCustomSubEnabledEdit(isCustomSub);

    setEditProdPriceVal(formatNumberWithCommas(product.price.toString()));
    setEditProdPrice(formatNumberWithCommas(product.price.toString()));
    setEditProdCurrency(product.currency || 'د.ع');
    setEditProdDescription(product.description || '');
    setEditProdImage(product.image || '');
    setEditProdIsHot(!!product.isHot);
    setEditProdRequiresFields(product.requiresFields || []);
    setEditProdFeatures(product.features || []);
    setEditProdDisplayStyle(product.displayStyle || 'standard');
    setEditProdSalesIcon(product.salesIcon || '🪙');
    setEditProdType(product.type || '');
    setEditProdStoreId(product.storeId || '');

    // Load discount info for editing
    const hasDiscount = product.hasDiscount === true || (product.originalPrice && product.originalPrice > product.price);
    setEditProdHasDiscount(!!hasDiscount);
    setEditProdOriginalPriceVal(product.originalPrice ? formatNumberWithCommas(product.originalPrice.toString()) : '');
    setEditProdDiscountPercent(
      product.discountPercent || (product.originalPrice && product.originalPrice > product.price 
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
        : '')
    );
    setEditProdDiscountBadge(product.discountBadge || '');
  };

  const handleUpdateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductToEdit) return;
    const cleanPrice = (editProdPrice || editProdPriceVal).replace(/,/g, '');
    const priceNum = parseFloat(cleanPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setErrorAlert('يرجى إدخال سعر صحيح أكبر من الصفر');
      return;
    }
    
    const updatedFields: Partial<Product> = {
      name: editProdName,
      category: editProdCategory,
      subcategory: editProdSubcategory ? editProdSubcategory.trim().toLowerCase() : undefined,
      type: editProdType ? editProdType.trim() : undefined,
      price: priceNum,
      originalPrice: editProdHasDiscount && editProdOriginalPriceVal ? Number(editProdOriginalPriceVal.replace(/,/g, '')) : undefined,
      discountPercent: editProdHasDiscount && editProdDiscountPercent !== '' ? Number(editProdDiscountPercent) : undefined,
      hasDiscount: editProdHasDiscount,
      discountBadge: editProdHasDiscount && editProdDiscountBadge ? editProdDiscountBadge.trim() : undefined,
      currency: editProdCurrency,
      description: editProdDescription,
      image: editProdImage,
      isHot: editProdIsHot,
      requiresFields: editProdRequiresFields,
      features: editProdFeatures,
      displayStyle: editProdDisplayStyle,
      salesIcon: editProdSalesIcon,
      storeId: editProdStoreId && editProdStoreId !== '' ? editProdStoreId : undefined
    };
    
    const success = await updateProduct(selectedProductToEdit.id, updatedFields);
    if (success) {
      showToast('تم تحديث معلومات المنتج ومزامنته فورياً بنجاح! 📱');
      setSelectedProductToEdit({
        ...selectedProductToEdit,
        ...updatedFields
      });
    } else {
      setErrorAlert('فشلت محاولة حفظ التعديلات على المنتج.');
    }
  };

  // Handlers for dedicated Discounts Tab
  const handleSelectProductForDiscount = (productId: string) => {
    setDiscountSelectedProductId(productId);
    if (!productId) {
      setDiscountOriginalPriceVal('');
      setDiscountNewPriceVal('');
      setDiscountPercentVal('');
      setDiscountBadgeVal('');
      return;
    }
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    const hasDiscount = prod.hasDiscount === true || (prod.originalPrice && prod.originalPrice > prod.price);
    if (hasDiscount && prod.originalPrice) {
      setDiscountOriginalPriceVal(formatNumberWithCommas(prod.originalPrice.toString()));
      setDiscountNewPriceVal(formatNumberWithCommas(prod.price.toString()));
      const pct = prod.discountPercent || Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100);
      setDiscountPercentVal(pct);
      setDiscountBadgeVal(prod.discountBadge || `خصم ${pct}% 🔥`);
    } else {
      // Default to 20% off from current price
      setDiscountOriginalPriceVal(formatNumberWithCommas(prod.price.toString()));
      const calcNewPrice = Math.round(prod.price * 0.8);
      setDiscountNewPriceVal(formatNumberWithCommas(calcNewPrice.toString()));
      setDiscountPercentVal(20);
      setDiscountBadgeVal('خصم 20% 🔥');
    }
  };

  const handleApplyDiscountPreset = (presetPercent: number) => {
    setDiscountPercentVal(presetPercent);
    setDiscountBadgeVal(`خصم ${presetPercent}% 🔥`);
    const origNum = parseFloat(discountOriginalPriceVal.replace(/,/g, ''));
    if (!isNaN(origNum) && origNum > 0) {
      const calculatedNewPrice = Math.round(origNum * (1 - presetPercent / 100));
      setDiscountNewPriceVal(formatNumberWithCommas(calculatedNewPrice.toString()));
    }
  };

  const handleSaveDiscountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discountSelectedProductId) {
      setErrorAlert('يرجى اختيار منتج أولاً لتطبيق الخصم عليه.');
      return;
    }
    const origPrice = parseFloat(discountOriginalPriceVal.replace(/,/g, ''));
    const newPrice = parseFloat(discountNewPriceVal.replace(/,/g, ''));

    if (isNaN(origPrice) || origPrice <= 0) {
      setErrorAlert('يرجى إدخال سعر قديم صحيح أكبر من الصفر.');
      return;
    }
    if (isNaN(newPrice) || newPrice <= 0) {
      setErrorAlert('يرجى إدخال سعر جديد بعد الخصم أكبر من الصفر.');
      return;
    }
    if (newPrice >= origPrice) {
      setErrorAlert('السعر الجديد بعد الخصم يجب أن يكون أقل من السعر القديم!');
      return;
    }

    const pct = discountPercentVal !== '' ? Number(discountPercentVal) : Math.round(((origPrice - newPrice) / origPrice) * 100);
    const badge = discountBadgeVal.trim() || `خصم ${pct}% 🔥`;

    const success = await applyDiscount(discountSelectedProductId, {
      originalPrice: origPrice,
      price: newPrice,
      discountPercent: pct,
      discountBadge: badge
    });

    if (success) {
      showToast('تم تطبيق وحفظ الخصم على المنتج بنجاح! 🏷️✨');
    } else {
      setErrorAlert('حدث خطأ أثناء حفظ الخصم.');
    }
  };

  const handleRemoveDiscountAction = async (productId: string) => {
    const success = await removeDiscount(productId);
    if (success) {
      showToast('تمت إزالة الخصم واسترجاع السعر الأصلي بنجاح 🔄');
      if (productId === discountSelectedProductId) {
        handleSelectProductForDiscount(productId);
      }
    } else {
      setErrorAlert('حدث خطأ أثناء إزالة الخصم.');
    }
  };

  const handleCreateSubProduct = async (catId: string, subId: string) => {
    if (!subFormName.trim() || !subFormPrice.trim() || !subFormDetails.trim()) {
      setErrorAlert('يرجى تعبئة كافة خيارات الباقة (الاسم، السعر، التفاصيل) لإدراجها بنجاح.');
      return;
    }
    const cleanPrice = subFormPrice.replace(/,/g, '');
    const priceNum = parseFloat(cleanPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setErrorAlert('يرجى كتابة سعر صحيح أكبر من الصفر.');
      return;
    }

    const slug = 'p-' + Date.now();
    const productToAdd: Product = {
      id: slug,
      name: subFormName.trim(),
      category: catId,
      subcategory: subId ? subId.trim().toLowerCase() : undefined,
      type: subFormType.trim() ? subFormType.trim() : undefined,
      price: priceNum,
      currency: 'د.ع',
      description: subFormDetails.trim(),
      image: 'https://picsum.photos/seed/' + slug + '/400/300',
      features: ['شحن مباشر وفوري', 'ضمان كامل للمنتج'],
      requiresFields: ['player_id'],
      displayStyle: subFormStyle,
      salesIcon: subFormIcon
    };

    const success = await addProduct(productToAdd);
    if (success) {
      showToast(`تمت إضافة باقة (${subFormName}) بنجاح وتفعيلها في فرع الشحن المختار! 📱`);
      setAddingProductForSub(null);
      setSubFormName('');
      setSubFormPrice('');
      setSubFormDetails('');
      setSubFormStyle('glass');
      setSubFormIcon('🪙');
      setSubFormType('');
    } else {
      setErrorAlert('فشلت محاولة مزامنة الباقة الجديدة مع الخادم.');
    }
  };

  const handleUpdateSubcatLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubcatKey) {
      setErrorAlert('الرجاء اختيار الفئة الفرعية المراد تعديلها أولاً.');
      return;
    }
    if (!customLabelInput.trim()) {
      setErrorAlert('الرجاء كتابة التسمية العربية الجديدة.');
      return;
    }
    const success = await updateSubcategoryLabel(selectedSubcatKey, customLabelInput.trim());
    if (success) {
      showToast(`تم تعديل تسمية القسم كـ "${customLabelInput.trim()}" ومزامنته ⚡`);
      setSelectedSubcatKey('');
      setCustomLabelInput('');
    } else {
      setErrorAlert('فشلت محاولة تعديل تسميات الأقسام.');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    requestConfirm(
      'تأكيد حذف المنتج 🗑️',
      `هل أنت متأكد تماماً من حذف المنتج "${name}" نهائياً من المتجر؟`,
      async () => {
        const success = await deleteProduct(id);
        if (success) {
          showToast('تم حذف المنتج وتحديث واجهة المتجر بنجاح 🗑️');
        } else {
          setErrorAlert('فشل حذف المنتج من قاعدة البيانات السحابية.');
        }
      }
    );
  };

  // 1.8. CATEGORIES MUTATION FUNCTIONS
  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubcId || !newSubcLabel) {
      setErrorAlert('يرجى كتابة معرّف الفرع (ID بالإنجليزية) والاسم العربي للفرع الجديد.');
      return;
    }
    const cleanSubId = newSubcId.trim().toLowerCase();
    const cleanSubLabel = newSubcLabel.trim();

    if (newSubcTargetType === 'existing') {
      if (!newSubcParentCatId) {
        setErrorAlert('الرجاء اختيار القسم الرئيسي من القائمة لربط هذا الفرع الجديد به.');
        return;
      }
      
      const targetCatId = newSubcParentCatId;
      
      // Update custom label first so the UI can resolve the name immediately
      await updateSubcategoryLabel(cleanSubId, cleanSubLabel);

      const nextOrder = categoriesOrder.map(cat => {
        if (cat.id === targetCatId) {
          const existingSubs = cat.subs || [];
          if (existingSubs.includes(cleanSubId)) {
            return {
              ...cat,
              hasSub: true
            };
          }
          return {
            ...cat,
            hasSub: true,
            subs: [...existingSubs, cleanSubId]
          };
        }
        return cat;
      });

      const success = await updateCategoriesOrder(nextOrder);
      if (success) {
        showToast(`🎉 تم إضافة فرع "${cleanSubLabel}" إلى القسم الرئيسي بنجاح!`);
        setNewSubcId('');
        setNewSubcLabel('');
      } else {
        setErrorAlert('حدث خطأ أثناء حفظ التعديل السحابي في المتجر.');
      }
    } else {
      // Create new main category AND attach this branch to it
      if (!newSubcNewParentCatId || !newSubcNewParentCatLabel) {
        setErrorAlert('يرجى تحديد المعرّف (ID) والاسم العربي للقسم الرئيسي الجديد المزمع إنشاؤه.');
        return;
      }
      const cleanParentId = newSubcNewParentCatId.trim().toLowerCase();
      const cleanParentLabel = newSubcNewParentCatLabel.trim();

      if (categoriesOrder.some(cat => cat.id === cleanParentId)) {
        setErrorAlert('معرّف القسم الرئيسي الجديد موجود مسبقاً في المتجر، يرجى ملء معرّف غير مكرر.');
        return;
      }

      await updateSubcategoryLabel(cleanSubId, cleanSubLabel);

      const newCategoryItem: CategoryOrderItem = {
        id: cleanParentId,
        label: cleanParentLabel,
        hasSub: true,
        subs: [cleanSubId]
      };

      const nextOrder = [...categoriesOrder, newCategoryItem];
      const success = await updateCategoriesOrder(nextOrder);
      if (success) {
        showToast(`🎉 تم إنشاء القسم الرئيسي الجديد "${cleanParentLabel}" مع فرع "${cleanSubLabel}" بنجاح!`);
        setNewSubcId('');
        setNewSubcLabel('');
        setNewSubcNewParentCatId('');
        setNewSubcNewParentCatLabel('');
      } else {
        setErrorAlert('فشل إنشاء القسم الرئيسي الجديد متبوعاً بكافة تفرعاته السحابية.');
      }
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatId || !newCatLabel) {
      setErrorAlert('يرجى كتابة معرّف القسم واسمه العربي للاستمرار.');
      return;
    }
    const cleanId = newCatId.trim().toLowerCase();
    
    if (categoriesOrder.some(cat => cat.id === cleanId)) {
      setErrorAlert('هذا المعرّف موجود بالفعل، يرجى اختيار معرّف جديد وفريد للقسم.');
      return;
    }

    const subsArray = newCatSubs.split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const newCategoryItem: CategoryOrderItem = {
      id: cleanId,
      label: newCatLabel.trim(),
      hasSub: newCatHasSub,
      subs: newCatHasSub ? subsArray : undefined
    };

    const nextOrder = [...categoriesOrder, newCategoryItem];
    const success = await updateCategoriesOrder(nextOrder);
    if (success) {
      showToast('🎉 تم إضافة القسم الرئيسي بنجاح وبث التعديلات للمتجر!');
      setNewCatId('');
      setNewCatLabel('');
      setNewCatHasSub(false);
      setNewCatSubs('');
    } else {
      setErrorAlert('حدث خطأ أثناء حفظ القسم الجديد في قواعد البيانات.');
    }
  };

  const handleStartEditCategory = (cat: CategoryOrderItem) => {
    setEditingCatId(cat.id);
    setEditCatLabelInput(cat.label);
    setEditCatHasSub(cat.hasSub);
    setEditCatSubsInput(cat.subs ? cat.subs.join(', ') : '');
  };

  const handleSaveEditCategory = async (catId: string) => {
    if (!editCatLabelInput.trim()) {
      setErrorAlert('الرجاء كتابة اسم عربي صحيح للقسم.');
      return;
    }

    const nextOrder = categoriesOrder.map(cat => {
      if (cat.id === catId) {
        const subsArray = editCatSubsInput.split(',')
          .map(s => s.trim())
          .filter(s => s.length > 0);
        return {
          ...cat,
          label: editCatLabelInput.trim(),
          hasSub: editCatHasSub,
          subs: editCatHasSub ? subsArray : undefined
        };
      }
      return cat;
    });

    const success = await updateCategoriesOrder(nextOrder);
    if (success) {
      showToast('🏷️ تم حفظ وتحديث تفاصيل القسم بنجاح!');
      setEditingCatId(null);
    } else {
      setErrorAlert('فشلت محاولة حفظ تعديلات القسم في المزامنة السحابية.');
    }
  };

  const handleMoveCategory = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === categoriesOrder.length - 1) return;

    const nextOrder = [...categoriesOrder];
    const swapTarget = direction === 'up' ? index - 1 : index + 1;
    
    // Swap items
    const temp = nextOrder[index];
    nextOrder[index] = nextOrder[swapTarget];
    nextOrder[swapTarget] = temp;

    const success = await updateCategoriesOrder(nextOrder);
    if (success) {
      showToast('🔄 تم إعادة ترتيب الاقسام وحفظ التنسيق بنجاح!');
    } else {
      setErrorAlert('حدث خطأ أثناء مزامنة الترتيب الجديد للأقسام.');
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    requestConfirm(
      '⚠️ هل أنت متأكد من حذف هذا القسم بالكامل؟',
      'سيتم حذف هذا القسم الرئيسي من المتجر والسايدبار فوراً. لن يؤثر ذلك على المنتجات، ولكن قد تضطر لتغيير الفئة المحددة للمنتجات التابعة له لاحقاً.',
      async () => {
        const nextOrder = categoriesOrder.filter(cat => cat.id !== catId);
        const success = await updateCategoriesOrder(nextOrder);
        if (success) {
          showToast('🗑️ تم حذف القسم من لوحة وبوابة نيو فون بنجاح!');
        } else {
          setErrorAlert('حدث خطأ غير متوقع أثناء حذف القسم.');
        }
      }
    );
  };

  // 2. BANNERS MUTATION FUNCTIONS
  const handleSaveBannerEdit = async (id: string) => {
    if (!editBannerFields.title || !editBannerFields.image) {
      setErrorAlert('يرجى توفير حقول صحيحة لإعلان البانر');
      return;
    }
    const success = await updateBanner(id, editBannerFields);
    if (success) {
      showToast('تمت مزامنة وحفظ تعديلات إشهار الإعلان المختار مجدداً 🖼️');
      setEditBannerId(null);
    } else {
      setErrorAlert('فشلت مزامنة البانر مع سيرفر فايربيس.');
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBanner.title || !newBanner.description || !newBanner.image) {
      setErrorAlert('يرجى ملء كافة تفاصيل البانر الإعلاني لتنزيله على السلايدر');
      return;
    }
    const bannerId = 'ad-' + Date.now();
    const bannerToAdd: AdBanner = {
      id: bannerId,
      title: newBanner.title,
      description: newBanner.description,
      image: newBanner.image,
      buttonText: newBanner.buttonText || 'تصفح العرض الآن 📱',
      categoryLink: newBanner.categoryLink || 'console_games',
      isMiniCard: newBanner.isMiniCard || false
    };

    const success = await addBanner(bannerToAdd);
    if (success) {
      showToast('تم رفع وتنزيل البانر الإعلاني الجديد بمدخل العروض بنجاح 📺');
      setNewBanner({
        title: '',
        description: '',
        image: 'https://picsum.photos/seed/slider_ad/1200/500',
        buttonText: 'تصفح العرض الآن 📱',
        categoryLink: 'console_games',
        isMiniCard: false
      });
    } else {
      setErrorAlert('حدث خطأ أثناء رفع البانر الجديد.');
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (adBanners.length <= 1) {
      setErrorAlert('لا يمكن حذف البانر الأخير، يجب بقاء إعلان واحد على الأقل على السلايدر لتفادي تفكك الواجهة.');
      return;
    }
    requestConfirm(
      'تأكيد حذف كارت الإعلان 📢',
      'هل تود حذف هذا البانر الإعلاني وإزالته من سلايدر الصفحة الرئيسية؟',
      async () => {
        const success = await deleteBanner(id);
        if (success) {
          showToast('تم حذف البانر وتوفير مساحات إضافية 🗑️');
        }
      }
    );
  };

  // 3. BROADCAST NOTIFICATIONS GENERATION + ONESIGNAL PUSH
  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = (newNotif.title || '').trim();
    const desc = (newNotif.desc || '').trim();

    if (!title || !desc) {
      const msg = 'يرجى توفير عنوان وتفاصيل كتابية مناسبة لإرسال الإشعار للزبائن';
      setErrorAlert(msg);
      setOneSignalResult({ type: 'error', message: msg });
      return;
    }

    setIsSendingOneSignal(true);
    setOneSignalResult(null);

    // Set dynamic badge design based on inputs
    let badgeColor = 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    if (newNotif.iconType === 'discount') {
      badgeColor = 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    } else if (newNotif.iconType === 'new') {
      badgeColor = 'bg-teal-500/10 text-teal-400 border border-teal-500/20';
    } else if (newNotif.iconType === 'gift') {
      badgeColor = 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
    }

    const nowIso = new Date().toISOString();
    const notifItem: NotificationItem = {
      id: 'notif-' + Date.now(),
      title,
      desc,
      badge: newNotif.badge || 'عرض خاص',
      badgeColor,
      iconType: (newNotif.iconType as 'discount' | 'new' | 'gift') || 'discount',
      productId: newNotif.productId || undefined,
      category: newNotif.category || undefined,
      time: formatNotificationTime(nowIso),
      createdAt: nowIso,
      code: newNotif.code || undefined
    };

    try {
      // 1. Save in-app notification item to Firestore history
      await addNotification(notifItem);

      // 2. Send real background Push Notification via server-side OneSignal REST API proxy
      const idToken = await currentUser.getIdToken();
      const response = await fetch('/api/onesignal/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          title,
          message: desc,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data?.ok) {
        const recipientsText =
          typeof data.recipients === 'number' ? ` (عدد المستلمين: ${data.recipients})` : '';
        const successMsg = `تم إرسال إشعار الدفع عبر OneSignal لجميع المشتركين بنجاح${recipientsText} 🔔🚀`;
        showToast(successMsg);
        setOneSignalResult({ type: 'success', message: successMsg });
        setNewNotif({
          title: '',
          desc: '',
          badge: 'عرض خاص',
          badgeColor: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
          iconType: 'discount',
          productId: '',
          category: '',
          code: ''
        });
      } else {
        const errMsg = data?.error || `فشل إرسال إشعار الدفع عبر OneSignal (رمز الخطأ: ${response.status}).`;
        setErrorAlert(errMsg);
        setOneSignalResult({ type: 'error', message: errMsg });
      }
    } catch (err: any) {
      const errMsg = `تعذر الاتصال بالخادم لإرسال إشعار OneSignal: ${err?.message || 'خطأ غير معروف'}`;
      setErrorAlert(errMsg);
      setOneSignalResult({ type: 'error', message: errMsg });
    } finally {
      setIsSendingOneSignal(false);
    }
  };

  const handleDeleteNotif = async (id: string) => {
    requestConfirm(
      'تأكيد تصفية الإشعار 🔔',
      'هل ترغب في حذف هذا الإشعار وتطهير مركز التنبيهات؟',
      async () => {
        const success = await deleteNotification(id);
        if (success) {
          showToast('تم تصفية الشعار من مركز الإشعارات 🗑️');
        }
      }
    );
  };

  const handleResetApp = async () => {
    requestConfirm(
      '🚨 تحذير استعادة الضبط الافتراضي للمتجر',
      'هل ترغب حقاً في إعادة ضبط المتجر بالكامل وإلغاء كافة المنتجات المضافة والأسعار المعدلة واستعادة القيم الأساسية؟ هذا الاختيار غير قابل للتراجع ولا يمكن إلغاؤه لاحقاً.',
      async () => {
        await resetStoreToDefault();
        showToast('تم إلغاء كافة التخصيصات واستعادة قيم نيو فون الأصلية بالكامل 🔄💥');
      }
    );
  };

  const handleDownloadBackup = () => {
    try {
      const backupData = {
        products,
        adBanners,
        notifications,
        backupTime: new Date().toISOString(),
        storeName: "نيو فون"
      };
      
      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const dateStr = new Date().toISOString().split('T')[0];
      link.download = `newphone_backup_${dateStr}.json`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      showToast('تم تحميل نسخة احتياطية من بيانات المتجر بالكامل بنجاح! 📥💾');
    } catch (err) {
      setErrorAlert('حدث خطأ أثناء محاولة توليد أو تحميل النسخة الاحتياطية.');
    }
  };

  return (
    <div id="newphone-admin-panel" className="space-y-4 sm:space-y-5 pb-10 text-right">
      
      {/* Dynamic Toast feedback on mutations */}
      {successToast && (
        <div className="fixed top-4 left-4 z-50 bg-emerald-500 text-slate-950 font-black px-4 py-2.5 rounded-xl shadow-3xl text-xs border border-emerald-400/20 animate-fade-in flex items-center gap-2">
          <Check size={15} className="stroke-[3]" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Dynamic Error alert feedback */}
      {errorAlert && (
        <div className="fixed top-4 left-4 z-50 bg-rose-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow-3xl text-xs border border-rose-450/20 animate-fade-in flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} />
            <span>{errorAlert}</span>
          </div>
          <button onClick={() => setErrorAlert(null)} className="p-1 hover:bg-white/10 rounded-lg">
            <X size={13} />
          </button>
        </div>
      )}

      {/* EXCLUSIVE VIP DASHBOARD HEADER */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#1b0612]/95 via-[#10030c]/90 to-[#070105]/95 border border-rose-500/30 shadow-2xl backdrop-blur-md space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 border-b border-rose-500/20 pb-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-black shadow-sm">
                <Crown size={12} className="text-amber-400 animate-pulse" />
                <span>المدير العام المعتمد (Admin VIP)</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>متصل ومصرح بالكامل 🟢</span>
              </span>
              <span className="text-[11px] font-mono font-black text-amber-300 bg-black/40 px-2.5 py-0.5 rounded-lg border border-white/10">
                hmdhadi07@gmail.com
              </span>
            </div>

            <div>
              <h1 className="text-lg sm:text-2xl font-black text-white flex items-center gap-2">
                <span>لوحة التحكم والإدارة لـ نيو فون</span>
                <span className="text-xl sm:text-2xl">📱👑</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 font-medium leading-relaxed">
                لوحة تحكم حصرية وشاملة: تحليل زوار الموقع، تحديث الأسعار والمنتجات، عجلة الحظ، إدارة الطلبات، وبث الإشعارات
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadBackup}
              className="px-3 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-md shadow-emerald-950/40"
            >
              <Download size={13} />
              <span>نسخة احتياطية (JSON) 📥</span>
            </button>

            <button
              onClick={() => navigateTo('home')}
              className="px-3.5 py-2 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-lg shadow-amber-500/20 font-sans"
            >
              <ArrowRight size={13} />
              <span>الرجوع للمتجر الرئيس 📱</span>
            </button>
          </div>
        </div>

        {/* QUICK STATS CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
          <div className="p-2.5 sm:p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 block font-bold">إجمالي المنتجات</span>
              <span className="text-lg sm:text-xl font-black text-white font-mono">{products.length}</span>
            </div>
            <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
              <ShoppingBag size={15} />
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 block font-bold">فواتير وطلبات الزبائن</span>
              <span className="text-lg sm:text-xl font-black text-orange-400 font-mono">{orders.length}</span>
            </div>
            <div className="p-2 rounded-lg bg-orange-500/15 text-orange-400">
              <FileText size={15} />
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 block font-bold">الأقسام المتاحة</span>
              <span className="text-lg sm:text-xl font-black text-purple-400 font-mono">{categoriesOrder.length}</span>
            </div>
            <div className="p-2 rounded-lg bg-purple-500/15 text-purple-400">
              <Layers size={15} />
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 block font-bold">المتاجر الشريكة</span>
              <span className="text-lg sm:text-xl font-black text-emerald-400 font-mono">{investorStores.length}</span>
            </div>
            <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
              <Store size={15} />
            </div>
          </div>
        </div>
      </div>

      {/* FILTER BAR & SEARCH IN ADMIN SECTIONS */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
          {/* Group Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-rose-500/20">
            {[
              { id: 'all', label: 'جميع الأقسام (15) 🌟' },
              { id: 'analytics', label: 'تحليل وإحصائيات 📊' },
              { id: 'catalog', label: 'المنتجات والتسعير 🛍️' },
              { id: 'structure', label: 'الهيكلة والتبويبات 📁' },
              { id: 'engagement', label: 'عجلة الحظ 🎡' },
              { id: 'commerce', label: 'الطلبات والمتاجر 📦' },
              { id: 'marketing', label: 'التسويق والإعلام 📢' },
              { id: 'system', label: 'إعدادات النظام ⚙️' }
            ].map(group => (
              <button
                key={group.id}
                onClick={() => setAdminTabGroup(group.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black whitespace-nowrap transition-all cursor-pointer ${
                  adminTabGroup === group.id
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-950/60 scale-100'
                    : 'bg-slate-900/60 hover:bg-slate-800/80 text-slate-350 hover:text-white border border-white/5'
                }`}
              >
                {group.label}
              </button>
            ))}
          </div>

          {/* Search inside sections */}
          <div className="relative min-w-[220px]">
            <input
              type="text"
              value={adminTabSearch}
              onChange={(e) => setAdminTabSearch(e.target.value)}
              placeholder="بحث سريع في أقسام لوحة الإدارة... 🔍"
              className="w-full bg-[#16030c]/90 border border-rose-500/30 rounded-xl px-3 py-1.5 text-[11px] text-white placeholder-slate-400 outline-none focus:border-amber-400 transition-colors font-medium"
            />
            {adminTabSearch && (
              <button
                onClick={() => setAdminTabSearch('')}
                className="absolute left-2.5 top-2 text-slate-400 hover:text-white"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* 13 TAB BUTTONS GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
          {[
            {
              id: 'analytics' as AdminTabKey,
              label: 'تحليل 📊',
              badge: 'الزوار والدخول',
              icon: <TrendingUp size={18} className="text-emerald-400" />,
              group: 'analytics',
              desc: 'إحصائيات الزوار وطرق تسجيل الدخول'
            },
            {
              id: 'products' as AdminTabKey,
              label: 'المنتجات والأسعار',
              badge: 'تسعير سريع',
              icon: <ShoppingBag size={18} className="text-amber-400" />,
              group: 'catalog',
              desc: 'إضافة منتجات وتعديل الأسعار'
            },
            {
              id: 'discounts' as AdminTabKey,
              label: 'خصومات 🏷️🔥',
              badge: 'عروض كبرى',
              icon: <Percent size={18} className="text-rose-400" />,
              group: 'catalog',
              desc: 'إدارة المنتجات المخفضة والعروض'
            },
            {
              id: 'manage_all' as AdminTabKey,
              label: 'إدارة المنتج ✏️',
              badge: 'تعديل شامل',
              icon: <Tag size={18} className="text-blue-400" />,
              group: 'catalog',
              desc: 'تعديل الصور والمميزات والحقول'
            },
            {
              id: 'categories' as AdminTabKey,
              label: 'إدارة الأقسام 📁',
              badge: 'رئيسي وفرعي',
              icon: <Layers size={18} className="text-purple-400" />,
              group: 'structure',
              desc: 'ترتيب وإضافة الأقسام والفروع'
            },
            {
              id: 'quick_tabs' as AdminTabKey,
              label: 'الـ 5 تبويبات 🛸',
              badge: 'أسفل الرئيسية',
              icon: <Sparkles size={18} className="text-cyan-400" />,
              group: 'structure',
              desc: 'تخصيص الأزرار الخمسة السريعة'
            },
            {
              id: 'lucky_wheel' as AdminTabKey,
              label: 'عجلة الحظ 🎡',
              badge: 'هدايا وأكواد',
              icon: <Sparkles size={18} className="text-amber-400" />,
              group: 'engagement',
              desc: 'إدارة جوائز الصيانة والأكواد'
            },
            {
              id: 'orders' as AdminTabKey,
              label: 'إدارة الطلبات 📦',
              badge: 'فواتير حية',
              icon: <FileText size={18} className="text-orange-400" />,
              group: 'commerce',
              desc: 'متابعة وتحديث طلبات الزبائن'
            },
            {
              id: 'stores' as AdminTabKey,
              label: 'إدارة المتاجر 🏪',
              badge: 'شركاء نيو فون',
              icon: <Store size={18} className="text-emerald-400" />,
              group: 'commerce',
              desc: 'إدارة المتاجر الاستثمارية الشريكة'
            },
            {
              id: 'banners' as AdminTabKey,
              label: 'بنرات الإعلانات 📺',
              badge: 'سلايدر العروض',
              icon: <Tv size={18} className="text-violet-400" />,
              group: 'marketing',
              desc: 'إدارة سلايدر وبنرات الواجهة'
            },
            {
              id: 'notifications' as AdminTabKey,
              label: 'إرسال إشعار فوري 🔔',
              badge: 'بث عام',
              icon: <Bell size={18} className="text-pink-400" />,
              group: 'marketing',
              desc: 'بث تنبيهات حية لكافة الزوار'
            },
            {
              id: 'user_inbox' as AdminTabKey,
              label: 'عروض ورسائل العملاء 💌',
              badge: 'مراسلة خاصة',
              icon: <Mail size={18} className="text-rose-400" />,
              group: 'marketing',
              desc: 'إرسال عروض شخصية ورسائل خاصة لكل عضو'
            },
            {
              id: 'contact' as AdminTabKey,
              label: 'تواصل معنا 📞',
              badge: 'روابط وبرامج',
              icon: <Phone size={18} className="text-teal-400" />,
              group: 'system',
              desc: 'تعديل روابط تليجرام، واتساب، إنستغرام وهواتف الدعم'
            },
            {
              id: 'footer' as AdminTabKey,
              label: 'تذييل المتجر 📝',
              badge: 'توقيع وحقوق',
              icon: <Settings size={18} className="text-sky-400" />,
              group: 'system',
              desc: 'أعمدة التذييل، التوقيع وحقوق الملكية'
            },
            {
              id: 'reset' as AdminTabKey,
              label: 'إعادة التهيئة 🔄',
              badge: 'ضبط المصنع',
              icon: <RefreshCw size={18} className="text-rose-400 animate-spin-slow" />,
              group: 'system',
              desc: 'استعادة البيانات الأصلية'
            }
          ]
            .filter(tab => {
              const matchesGroup = adminTabGroup === 'all' || tab.group === adminTabGroup;
              const matchesSearch = !adminTabSearch.trim() ||
                tab.label.toLowerCase().includes(adminTabSearch.toLowerCase()) ||
                tab.desc.toLowerCase().includes(adminTabSearch.toLowerCase()) ||
                tab.badge.toLowerCase().includes(adminTabSearch.toLowerCase());
              return matchesGroup && matchesSearch;
            })
            .map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-2.5 rounded-xl text-right transition-all cursor-pointer flex flex-col justify-between gap-2 relative overflow-hidden border ${
                    isActive
                      ? 'bg-gradient-to-br from-rose-900/60 via-amber-950/40 to-[#1e0413]/90 border-amber-400/80 shadow-xl shadow-rose-950/50 scale-[1.02] ring-1 ring-amber-400/50'
                      : 'bg-[#15040d]/80 hover:bg-[#200615] border-white/10 hover:border-white/20'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  )}
                  <div className="flex items-center justify-between gap-1">
                    <div className={`p-1.5 rounded-lg ${isActive ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-slate-300'}`}>
                      {tab.icon}
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'bg-white/5 text-slate-400'
                    }`}>
                      {tab.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className={`text-[11px] font-black block ${isActive ? 'text-white' : 'text-slate-200'}`}>
                      {tab.label}
                    </h3>
                    <p className="text-[9px] text-slate-400 line-clamp-1 mt-0.5 font-medium">
                      {tab.desc}
                    </p>
                  </div>
                </button>
              );
            })}
        </div>
      </div>

      {/* ACTIVE TAB HEADER BANNER */}
      <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-l from-[#1f0513]/90 via-[#14020a]/80 to-[#0e0208]/90 border border-rose-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            {activeTab === 'analytics' && <TrendingUp size={20} />}
            {activeTab === 'products' && <ShoppingBag size={20} />}
            {activeTab === 'discounts' && <Percent size={20} />}
            {activeTab === 'manage_all' && <Tag size={20} />}
            {activeTab === 'categories' && <Layers size={20} />}
            {activeTab === 'quick_tabs' && <Sparkles size={20} />}
            {activeTab === 'lucky_wheel' && <Sparkles size={20} />}
            {activeTab === 'orders' && <FileText size={20} />}
            {activeTab === 'stores' && <Store size={20} />}
            {activeTab === 'banners' && <Tv size={20} />}
            {activeTab === 'notifications' && <Bell size={20} />}
            {activeTab === 'user_inbox' && <Mail size={20} className="text-rose-400" />}
            {activeTab === 'contact' && <Phone size={20} className="text-teal-400" />}
            {activeTab === 'footer' && <Settings size={20} />}
            {activeTab === 'reset' && <RefreshCw size={20} />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-bold">القسم النشط حالياً:</span>
              <h2 className="text-sm sm:text-base font-black text-white">
                {activeTab === 'analytics' && 'تحليل زوار الموقع وطرق تسجيل الدخول 📊'}
                {activeTab === 'products' && 'إدارة أسعار وإضافة منتجات المتجر 📱'}
                {activeTab === 'discounts' && 'إدارة قسم الخصومات والعروض الكبرى 🏷️🔥'}
                {activeTab === 'manage_all' && 'إدارة وتعديل المنتجات والمميزات ✏️'}
                {activeTab === 'categories' && 'إدارة الأقسام والفروع داخل المتجر 📁'}
                {activeTab === 'quick_tabs' && 'تخصيص الـ 5 تبويبات السريعة أسفل الشاشة 🛸'}
                {activeTab === 'lucky_wheel' && 'عجلة الحظ لزبائن الصيانة والهدايا والأكواد 🎡'}
                {activeTab === 'orders' && 'إدارة ومتابعة طلبات وفواتير الزبائن 📦'}
                {activeTab === 'stores' && 'إدارة المتاجر الاستثمارية الشريكة 🏪'}
                {activeTab === 'banners' && 'إدارة بنرات وسلايدر الإعلانات 📺'}
                {activeTab === 'notifications' && 'إرسال وبث إشعارات حية للعملاء 🔔'}
                {activeTab === 'user_inbox' && 'إدارة العروض الشخصية ورسائل العملاء الخاصة 💌'}
                {activeTab === 'contact' && 'إدارة وتعديل قسم تواصل معنا والبرامج والروابط 📞'}
                {activeTab === 'footer' && 'تذييل المتجر والتوقيع وحقوق الملكية 📝'}
                {activeTab === 'reset' && 'إعادة ضبط المصنع واستعادة التهيئة الافتراضية 🔄'}
              </h2>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              {activeTab === 'analytics' && 'إحصائيات مباشرة لعدد الزوار، المتواجدون الآن، وتوزيع طرق تسجيل دخول العملاء'}
              {activeTab === 'products' && 'أضف باقات شحن أو منتجات جديدة وحدد الأسعار والعملة ومميزات الباقة'}
              {activeTab === 'discounts' && 'حدد الأسعار قبل وبعد التخفيض، ونسبة الخصم المئوية والبادج الترويجي'}
              {activeTab === 'manage_all' && 'عدل أو احذف أي منتج في المتجر، غير الصور، الحقول المطلوبة ونمط العرض'}
              {activeTab === 'categories' && 'تحكم بترتيب وتسميات الأقسام وأنشئ أقساماً فرعية مخصصة'}
              {activeTab === 'quick_tabs' && 'تحكم بالأزرار الخمسة السريعة التي تظهر في شريط التنقل السفلي في الرئيسية'}
              {activeTab === 'lucky_wheel' && 'عدل جوائز عجلة الحظ، أضف أكواد جديدة لزبائن الصيانة وتتبع الأكواد المستخدمة'}
              {activeTab === 'orders' && 'تتبع طلبات الشراء الواردة من الزبائن، حدث حالات الطلب (قيد التنفيذ / مكتمل) أو احذفها'}
              {activeTab === 'stores' && 'أضف متاجر شريكة جديدة مع بيانات التواصل المباشر عبر واتساب وتليجرام'}
              {activeTab === 'banners' && 'عدل صور سلايدر العروض والإعلانات الترويجية المتحركة في الصفحة الرئيسية'}
              {activeTab === 'notifications' && 'أرسل إشعاراً فورياً يصل لجميع زوار المتجر مع رابط مباشر للقسم أو المنتج'}
              {activeTab === 'user_inbox' && 'أرسل عروضاً حصرية أو رسائل خاصة تصل مباشرة إلى بروفايل المستخدم المحدد فقط'}
              {activeTab === 'contact' && 'تحكم بروابط تليجرام، واتساب، إنستغرام، أرقام الدعم الهاتفي، ساعات العمل، والموقع الجغرافي'}
              {activeTab === 'footer' && 'حدث أرقام الهواتف، نصوص الروابط السريعة، التوقيع البراندي، وحقوق الملكية'}
              {activeTab === 'reset' && 'إعادة ضبط مصنع شامل لكافة المنتجات والأقسام والعودة للبيانات الأصلية'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 font-mono">
            {activeTab.toUpperCase()}
          </span>
        </div>
      </div>

      {/* TAB CONTENT SPACES */}
      <div className="bg-[#0b102e]/75 border border-white/10 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-sm animate-fade-in">
        
        {/* TAB 1: PRODUCTS & PRICING */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <ShoppingBag className="text-amber-500 shrink-0" size={20} />
              <h2 className="text-lg font-black text-white">إدارة أسعار وإضافة منتجات المتجر</h2>
            </div>

            {/* Form to Add New Product */}
            <form onSubmit={handleCreateProduct} className="p-4 sm:p-5 bg-slate-950/40 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-extrabold text-amber-400 flex items-center justify-end gap-1.5 mb-2">
                <Plus size={16} />
                <span>إضافة باقة أو منتج جديد للمتجر 📱</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">اسم المنتج / الباقة *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: شدات ببجي 660 UC"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-right font-sans font-bold"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">السعر للمستهلك *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: 14,500"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-right font-sans font-black"
                    value={priceInputVal}
                    onChange={(e) => {
                      const val = e.target.value;
                      const formatted = formatNumberWithCommas(val);
                      setPriceInputVal(formatted);
                      const numeric = parseFloat(val.replace(/,/g, ''));
                      setNewProduct({ ...newProduct, price: isNaN(numeric) ? 0 : numeric });
                    }}
                  />
                  {newProduct.price ? (
                    <div className="text-right text-[10px] text-emerald-400 font-black pt-1">
                      التمثيل بالفواصل: {Number(newProduct.price).toLocaleString()} {newProduct.currency} 📱
                    </div>
                  ) : null}
                </div>

                <div className="space-y-1.5 text-right font-sans">
                  <label className="text-[10px] text-slate-400 font-black uppercase">الفئة الرئيسية *</label>
                  <select
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-right font-bold cursor-pointer"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  >
                    {categoriesOrder.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label} 📁</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* DISCOUNT OPTION WHEN ADDING PRODUCT (خيار الخصم عند إضافة منتج) */}
              <div className="bg-[#1b030e]/70 border border-rose-500/25 p-4 rounded-2xl space-y-3 text-right">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="text-[10px] text-rose-300/80 font-bold">
                    💡 يمكنك تطبيق خصم مباشر على هذا المنتج وتحديد السعر القديم والجديد ونسبة التخفيض وشارة العرض
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer select-none bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/20 hover:bg-rose-500/20 transition-all">
                    <span className="text-xs font-black text-rose-300">تفعيل خيار الخصم لهذا المنتج 🏷️🔥</span>
                    <input
                      type="checkbox"
                      checked={newProductHasDiscount}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setNewProductHasDiscount(checked);
                        if (checked && !newProductOriginalPriceVal && newProduct.price) {
                          const orig = Math.round(Number(newProduct.price) * 1.25);
                          setNewProductOriginalPriceVal(formatNumberWithCommas(orig.toString()));
                          setNewProductDiscountPercent(20);
                          setNewProductDiscountBadge('خصم 20% 🔥');
                        }
                      }}
                      className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                    />
                  </label>
                </div>

                {newProductHasDiscount && (
                  <div className="pt-3 border-t border-rose-500/20 space-y-3 animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      
                      {/* السعر القديم */}
                      <div className="space-y-1 text-right">
                        <label className="text-[10px] text-slate-300 font-black">السعر القديم (الأصلي) *</label>
                        <input
                          type="text"
                          placeholder="مثال: 20,000"
                          value={newProductOriginalPriceVal}
                          onChange={(e) => {
                            const val = formatNumberWithCommas(e.target.value);
                            setNewProductOriginalPriceVal(val);
                            const origNum = parseFloat(val.replace(/,/g, ''));
                            const curPrice = Number(newProduct.price || 0);
                            if (origNum > 0 && curPrice > 0 && origNum > curPrice) {
                              const pct = Math.round(((origNum - curPrice) / origNum) * 100);
                              setNewProductDiscountPercent(pct);
                              if (!newProductDiscountBadge || newProductDiscountBadge.startsWith('خصم')) {
                                setNewProductDiscountBadge(`خصم ${pct}% 🔥`);
                              }
                            }
                          }}
                          className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3 py-2 text-xs outline-none focus:border-rose-400 font-mono font-bold"
                        />
                      </div>

                      {/* السعر الجديد بعد الخصم */}
                      <div className="space-y-1 text-right">
                        <label className="text-[10px] text-rose-300 font-black">السعر الجديد (بعد الخصم) *</label>
                        <input
                          type="text"
                          placeholder="مثال: 15,000"
                          value={priceInputVal}
                          onChange={(e) => {
                            const val = formatNumberWithCommas(e.target.value);
                            setPriceInputVal(val);
                            const newNum = parseFloat(val.replace(/,/g, '')) || 0;
                            setNewProduct({ ...newProduct, price: newNum });
                            const origNum = parseFloat(newProductOriginalPriceVal.replace(/,/g, '')) || 0;
                            if (origNum > 0 && newNum > 0 && origNum > newNum) {
                              const pct = Math.round(((origNum - newNum) / origNum) * 100);
                              setNewProductDiscountPercent(pct);
                              if (!newProductDiscountBadge || newProductDiscountBadge.startsWith('خصم')) {
                                setNewProductDiscountBadge(`خصم ${pct}% 🔥`);
                              }
                            }
                          }}
                          className="w-full bg-[#110207] text-rose-300 rounded-xl border border-rose-500/40 px-3 py-2 text-xs outline-none focus:border-rose-400 font-mono font-black"
                        />
                      </div>

                      {/* نسبة التخفيض */}
                      <div className="space-y-1 text-right">
                        <label className="text-[10px] text-slate-300 font-black">نسبة التخفيض (%) *</label>
                        <div className="relative">
                          <input
                            type="number"
                            min="1"
                            max="99"
                            placeholder="مثال: 25"
                            value={newProductDiscountPercent}
                            onChange={(e) => {
                              const pct = Number(e.target.value);
                              setNewProductDiscountPercent(pct);
                              const origNum = parseFloat(newProductOriginalPriceVal.replace(/,/g, '')) || 0;
                              if (origNum > 0 && pct > 0 && pct < 100) {
                                const newPriceCalc = Math.round(origNum * (1 - pct / 100));
                                setPriceInputVal(formatNumberWithCommas(newPriceCalc.toString()));
                                setNewProduct({ ...newProduct, price: newPriceCalc });
                                if (!newProductDiscountBadge || newProductDiscountBadge.startsWith('خصم')) {
                                  setNewProductDiscountBadge(`خصم ${pct}% 🔥`);
                                }
                              }
                            }}
                            className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3 py-2 text-xs outline-none focus:border-rose-400 font-bold"
                          />
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-rose-400 font-black">%</span>
                        </div>
                      </div>

                      {/* شارة وعلامة الخصم */}
                      <div className="space-y-1 text-right">
                        <label className="text-[10px] text-slate-300 font-black">علامة وشارة الخصم</label>
                        <input
                          type="text"
                          placeholder="مثال: خصم 25% 🔥 أو تخفيض خاص"
                          value={newProductDiscountBadge}
                          onChange={(e) => setNewProductDiscountBadge(e.target.value)}
                          className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3 py-2 text-xs outline-none focus:border-rose-400 font-bold"
                        />
                      </div>

                    </div>

                    {/* Quick percentage buttons */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      <span className="text-[10px] text-slate-400 font-bold">نسب سريعة:</span>
                      {[10, 15, 20, 25, 30, 40, 50, 70].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => {
                            setNewProductDiscountPercent(pct);
                            setNewProductDiscountBadge(`خصم ${pct}% 🔥`);
                            const origNum = parseFloat(newProductOriginalPriceVal.replace(/,/g, '')) || Number(newProduct.price) || 10000;
                            if (!newProductOriginalPriceVal) {
                              setNewProductOriginalPriceVal(formatNumberWithCommas(origNum.toString()));
                            }
                            const calculatedNewPrice = Math.round(origNum * (1 - pct / 100));
                            setPriceInputVal(formatNumberWithCommas(calculatedNewPrice.toString()));
                            setNewProduct({ ...newProduct, price: calculatedNewPrice });
                          }}
                          className="px-2.5 py-1 bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/25 rounded-lg text-[10px] font-black transition-all cursor-pointer"
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 text-right md:col-span-2">
                  <label className="text-[10px] text-slate-400 font-black uppercase">صورة الباقة أو المنتج *</label>
                  
                  <div className="bg-[#11193d]/50 p-4 border border-white/8 rounded-2xl space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => document.getElementById('upload-product-file')?.click()}
                          className="w-full sm:w-auto px-4 py-2.5 bg-amber-500/15 text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-slate-950 font-black rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                        >
                          <Upload size={14} />
                          <span>اختيار صورة من الاستوديو 📸</span>
                        </button>
                        <input
                          id="upload-product-file"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileChange(e, (base64) => setNewProduct({ ...newProduct, image: base64 }))}
                        />
                      </div>
                      
                      <div className="text-[10px] text-amber-500/90 font-bold self-start sm:self-center text-right leading-relaxed">
                        <span>💡 المقاس المطلـوب: مربع أو مستطيل متوسط (مثل 400 × 300) والوزن المفضل بحدود 150 - 450 كيلوبايت.</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2.5 border-t border-white/5">
                      <div className="flex-1 space-y-1">
                        <span className="text-[9px] text-slate-400 block font-bold">مسار الصورة النهائي (يُمكنك أيضاً لصق رابط خارجي هنا):</span>
                        <input
                          type="text"
                          required
                          placeholder="سيتم ملء هذا الحقل تلقائياً عند رفع صورة من الاستوديو"
                          className="w-full bg-[#0a102e]/80 text-white rounded-xl border border-white/10 px-3.5 py-2 text-xs outline-none focus:border-amber-400 transition-colors text-left font-mono font-medium"
                          value={newProduct.image}
                          onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                        />
                      </div>
                      
                      {newProduct.image && (
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-slate-950/40 shrink-0 self-end">
                          <img src={newProduct.image} loading="lazy" decoding="async" className="w-full h-full object-cover" alt="المعاينة" referrerPolicy="no-referrer" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-right self-end pb-1 w-full relative">
                  <div className="flex items-center justify-between font-sans">
                    <span className="text-[9px] text-slate-400 mt-1">تحديد فرع من القائمة أو إضافة فريد</span>
                    <label className="text-[10px] text-slate-400 font-black uppercase">الفئة الفرعية (الفرع المعين بالمتجر)</label>
                  </div>
                  
                  {/* Styled selection dropdown list */}
                  <select
                    className="w-full bg-[#11193d]/85 text-white rounded-xl border border-white/10 px-3.5 py-4 text-xs outline-none focus:border-amber-400 font-sans font-bold cursor-pointer transition-colors text-right"
                    value={customSubEnabled ? '__custom__' : (newProduct.subcategory || '')}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__custom__') {
                        setCustomSubEnabled(true);
                        setNewProduct({ ...newProduct, subcategory: '' });
                      } else {
                        setCustomSubEnabled(false);
                        setNewProduct({ ...newProduct, subcategory: val });
                      }
                    }}
                  >
                    <option value="">-- جعل المنتج قسم رئيسي (بدون فئة فرعية) --</option>
                    
                    {/* List of currently existing branches within the main category */}
                    {(() => {
                      const existingSubs = getExistingSubcategories(newProduct.category);
                      if (existingSubs.length === 0) return null;
                      return (
                        <optgroup label="الفروع المتوفرة حالياً في هذا القسم">
                          {existingSubs.map((sub) => {
                            const label = customSubcategoryLabels[sub] || SUBCATEGORIES_LABELS[sub] || sub;
                            return (
                              <option key={sub} value={sub}>
                                {label} ({sub})
                              </option>
                            );
                          })}
                        </optgroup>
                      );
                    })()}

                    <option value="__custom__">✍️ + إضافة وتسمية فرع جديد بالكامل (كتابة معرّف جديد)...</option>
                  </select>

                  {/* If custom subcategory is enabled, show the text input for code entry */}
                  {customSubEnabled && (
                    <div className="mt-2 text-right bg-slate-950/25 p-3.5 rounded-xl border border-white/5 animate-zoom-in space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] text-amber-500 font-extrabold">يرجى استخدام الحروف الإنجليزية الصغيرة والشرطة السفلية (مثال: mobile_game_pubg)</span>
                        <span className="text-[10px] text-slate-200 font-bold">اكتب كود/معرّف الفرع الجديد:</span>
                      </div>
                      <input
                        type="text"
                        placeholder="مثال: custom_pubg_pack"
                        className="w-full bg-[#0d1233] text-amber-500 rounded-lg border border-white/10 px-3.5 py-2 text-xs font-mono font-bold text-left outline-none focus:border-amber-400"
                        value={newProduct.subcategory || ''}
                        onChange={(e) => setNewProduct({ ...newProduct, subcategory: e.target.value })}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* DISPLAY STYLE & SALES ICON SELECTORS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/20 p-4 rounded-xl border border-white/5 text-right font-sans">
                <div className="space-y-1.5 text-right font-sans">
                  <label className="text-[10px] text-slate-400 font-black uppercase">نمط شكل عرض علبة الشحن 🎨</label>
                  <select
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold cursor-pointer transition-colors text-right"
                    value={newProduct.displayStyle || 'standard'}
                    onChange={(e) => setNewProduct({ ...newProduct, displayStyle: e.target.value as 'standard' | 'glass' | 'image_only' | 'neon_vip' })}
                  >
                    <option value="standard">بطاقة توصيف تقليدية (البكج العادي مع كتابة طويلة وصورة متحركة) 📄</option>
                    <option value="glass">بطاقة شحن زجاجية مضيئة (مثل شدات ببجي، وتيك توك، ولودو) ✨</option>
                    <option value="image_only">بطاقة صورة فقط داخل إطار زجاجي احترافي (الضغط يفتح التفاصيل) 🖼️</option>
                    <option value="neon_vip">بطاقة VIP مضيئة بالنيون واللمعان الكوني (عرض مميز خاص) 🌟</option>
                  </select>
                </div>

                <div className="space-y-1.5 text-right font-sans">
                  <label className="text-[10px] text-slate-400 font-black uppercase">رمز أيقونة المبيعات المعروض بالبطاقة الزجاجية 🪙</label>
                  <select
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold cursor-pointer transition-colors text-right"
                    value={newProduct.salesIcon || '🪙'}
                    disabled={(newProduct.displayStyle || 'standard') !== 'glass' && (newProduct.displayStyle || 'standard') !== 'neon_vip'}
                    onChange={(e) => setNewProduct({ ...newProduct, salesIcon: e.target.value })}
                  >
                    <option value="🪙">🪙 شدات / ذهب / كوينز عام</option>
                    <option value="💎">💎 جواهر شحن / ماسات يلا لودو</option>
                    <option value="⚽">⚽ كوينزات رياضية PES / FC</option>
                    <option value="🧱">🧱 مكعبات روبوكس Roblox</option>
                    <option value="🍿">🍿 اشتراك بلس / فيلم / نتفليكس</option>
                    <option value="🔑">🔑 كرت شحن / رموز / بطاقة ومفتاح</option>
                        <option value="📺">📺 بث مباشر / برامج وتطبيقات</option>
                        <option value="⭐">⭐ نجوم تليغرام / رشق ونقاط مميزة</option>
                      </select>
                    </div>
                  </div>

              {/* AFFILIATED INVESTOR STORE SELECTOR */}
              <div className="bg-[#11193d]/50 p-4 border border-white/8 rounded-2xl text-right font-sans space-y-1.5">
                <label className="text-[10px] text-slate-400 font-black uppercase block">تابع لمتجر مستثمر شريك ؟ (اختياري) 🏪</label>
                <select
                  className="w-full bg-[#0d1233] text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold cursor-pointer transition-colors text-right"
                  value={newProduct.storeId || ''}
                  onChange={(e) => setNewProduct({ ...newProduct, storeId: e.target.value })}
                >
                  <option value="">-- متجر نيو فون الرئيسي (المتجر الرسمي الأساسي لخدمات نيو فون) --</option>
                  {investorStores.map(store => (
                    <option key={store.id} value={store.id}>متجر المستثمر: {store.name} (المالك: {store.ownerName}) 🏪</option>
                  ))}
                </select>
                <span className="text-[9px] text-slate-400 block leading-relaxed mt-1">
                  💡 تلميح: تحديد متجر مستثمر من القائمة أعلاه سيقوم بعرض المنتج وتصنيفه كلياً كباقة ضمن المتجر الفرعي التابع لهذا المستثمر فقط، وإخراجه من تصفح خدمات نيو فون الرئيسية المنفصلة.
                </span>
              </div>

              {/* INTERNAL SUB-TAB / TYPE FILTER SELECTOR */}
              <div className="bg-[#11193d]/50 p-4 border border-white/8 rounded-2xl text-right font-sans space-y-1.5">
                <div className="flex justify-between items-center font-sans">
                  <span className="text-[9px] text-amber-500 font-bold">
                    سيقوم هذا بإنشاء أزرار تصفية علوية للزبائن لتجنب التمرير الطويل (مثل: ذهب يلا لودو 🪙 و جواهر يلا لودو 💎)
                  </span>
                  <label className="text-[10px] text-slate-400 font-black uppercase">
                    التبويب الداخلي / فلتر التصفية لمنتجات هذا الفرع (اختياري) 🏷️
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="مثال: ذهب يلا لودو 🪙 ، جواهر يلا لودو 💎 ، شدات الآيدي ⚡ ، كوينز بيس ⚽"
                  className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold text-right"
                  value={newProduct.type || ''}
                  onChange={(e) => setNewProduct({ ...newProduct, type: e.target.value })}
                />
              </div>

                  <div className="space-y-1.5 text-right font-sans">
                    <label className="text-[10px] text-slate-400 font-black uppercase font-sans">الوصف التفصيلي للمنتج والكلام *</label>
                    <textarea
                      required
                      placeholder="اكتب الكلام والتفاصيل والضمان والشحن الذي سيظهر للزبائن..."
                      rows={2}
                      className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-medium"
                      value={newProduct.description || ''}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    />
                  </div>

                  <div className="flex justify-start font-sans">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-xl cursor-pointer shadow-lg active:scale-95 transition-all flex items-center gap-1.5"
                    >
                      <Plus size={16} />
                      <span>تثبيت وإضافة المنتج للمتجر 🚀</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

        {/* TAB 2: PRODUCT MANAGEMENT & EDITING */}
        {activeTab === 'manage_all' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4 text-right justify-end font-sans font-medium">
              <h2 className="text-lg font-black text-white">إدرارة وتعديل كافة المنتجات والأسعار ✏️</h2>
              <Tag className="text-amber-500 shrink-0" size={20} />
            </div>

            <p className="text-slate-400 text-xs leading-relaxed text-right md:-mt-6 font-sans">
              اختر أي خدمة أو منتج موجود في متجر نيو فون لتعديل تفاصيله بالكامل (الاسم، السعر، القسم التابع له، طريقة العرض والمميزات) أو لحذفه نهائياً بكل سهولة وبساطة.
            </p>

            {/* Part 2: Product Edit Form */}
            <div className="bg-slate-950/20 p-5 rounded-2xl border border-white/5 space-y-4 text-right">
                  <h3 className="text-sm font-black text-amber-400 flex items-center justify-end gap-1.5 font-sans animate-fade-in">
                    <span>تعديل كافة حقول وتفاصيل أي منتج ✏️</span>
                    <span>🛒</span>
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed font-sans">
                    اضغط على القائمة المنسدلة واختر أي منتج بالمتجر، وسيتم تلقائياً ملء الحقول لتتمكن من تعديل اسمه، سعره، القسم التابع له، الوصف والخصائص المطلوبة بالكامل.
                  </p>

                  {/* Selector for product */}
                  <div className="space-y-1.5 max-w-sm ml-auto text-right font-sans">
                    <label className="block text-[11px] font-bold text-slate-350">اختر المنتج الذي ترغب بتعديله:</label>
                    <select
                      className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500 text-right cursor-pointer"
                      value={selectedProductToEdit?.id || ''}
                      onChange={(e) => {
                        const prod = products.find(p => p.id === e.target.value);
                        if (prod) {
                          selectProductForEditingHandler(prod);
                        } else {
                          setSelectedProductToEdit(null);
                        }
                      }}
                    >
                      <option value="">-- اختر منتجاً من القائمة --</option>
                      {products.map(p => {
                        const subLabel = p.subcategory ? ` -> ${customSubcategoryLabels[p.subcategory] || SUBCATEGORIES_LABELS[p.subcategory] || p.subcategory}` : '';
                        return (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.price.toLocaleString()} د.ع) - [{p.category}{subLabel}]
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {selectedProductToEdit && (
                    <form onSubmit={handleUpdateProductSubmit} className="space-y-6 border-t border-white/5 pt-6 animate-fade-in text-right font-sans">
                      
                      {/* Grid fields */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        
                        {/* Name */}
                        <div className="space-y-1.5 text-right font-sans">
                          <label className="block text-[11px] font-bold text-slate-300 font-sans">اسم المنتج المكتوب للزبون *</label>
                          <input
                            type="text"
                            required
                            className="w-full bg-[#080d2c] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:ring-1 focus:ring-amber-500 text-right font-medium"
                            value={editProdName}
                            onChange={(e) => setEditProdName(e.target.value)}
                          />
                        </div>

                        {/* Price */}
                        <div className="space-y-1.5 text-right font-sans font-medium">
                          <label className="block text-[11px] font-bold text-slate-300">سعر المنتج بالدينار العراقي (د.ع) *</label>
                          <input
                            type="text"
                            required
                            className="w-full bg-[#080d2c] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-amber-400 outline-none focus:ring-1 focus:ring-amber-500 text-left font-mono font-bold"
                            value={editProdPrice}
                            onChange={(e) => {
                              const val = e.target.value.replace(/,/g, '');
                              if (!isNaN(Number(val))) {
                                setEditProdPrice(Number(val).toLocaleString());
                              } else {
                                setEditProdPrice(e.target.value);
                              }
                            }}
                          />
                        </div>

                        {/* Currency */}
                        <div className="space-y-1.5 text-right font-sans">
                          <label className="block text-[11px] font-bold text-slate-300 font-sans">العملة المعروضة</label>
                          <input
                            type="text"
                            className="w-full bg-[#080d2c] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 outline-none focus:ring-1 focus:ring-amber-500 text-right font-medium"
                            value={editProdCurrency}
                            onChange={(e) => setEditProdCurrency(e.target.value)}
                          />
                        </div>

                        {/* Category */}
                        <div className="space-y-1.5 text-right font-sans">
                          <label className="block text-[11px] font-bold text-slate-300 font-sans">القسم الرئيسي بالمتجر *</label>
                          <select
                            className="w-full bg-[#080d2c] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:ring-1 focus:ring-amber-500 text-right cursor-pointer font-medium"
                            value={editProdCategory}
                            onChange={(e) => setEditProdCategory(e.target.value)}
                          >
                            {categoriesOrder.map(cat => (
                              <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                          </select>
                        </div>

                        {/* EDIT PRODUCT DISCOUNT CONTROLS (خيار الخصم عند تعديل المنتج) */}
                        <div className="col-span-1 md:col-span-2 bg-[#1b030e]/70 border border-rose-500/25 p-4 rounded-2xl space-y-3 text-right">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                            <span className="text-[10px] text-rose-300 font-bold">
                              💡 ضبط الخصم والسعر القديم والجديد ونسبة التخفيض لهذا المنتج
                            </span>
                            <label className="flex items-center gap-2 cursor-pointer select-none bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/20 hover:bg-rose-500/20 transition-all">
                              <span className="text-xs font-black text-rose-300">تفعيل خصم لهذا المنتج 🏷️🔥</span>
                              <input
                                type="checkbox"
                                checked={editProdHasDiscount}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setEditProdHasDiscount(checked);
                                  if (checked && !editProdOriginalPriceVal) {
                                    const curPrice = parseFloat((editProdPrice || editProdPriceVal).replace(/,/g, '')) || 10000;
                                    const orig = Math.round(curPrice * 1.25);
                                    setEditProdOriginalPriceVal(formatNumberWithCommas(orig.toString()));
                                    setEditProdDiscountPercent(20);
                                    setEditProdDiscountBadge('خصم 20% 🔥');
                                  }
                                }}
                                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                              />
                            </label>
                          </div>

                          {editProdHasDiscount && (
                            <div className="pt-3 border-t border-rose-500/20 space-y-3 animate-fade-in">
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                                
                                <div className="space-y-1 text-right">
                                  <label className="text-[10px] text-slate-300 font-black">السعر القديم (الأصلي) *</label>
                                  <input
                                    type="text"
                                    placeholder="مثال: 20,000"
                                    value={editProdOriginalPriceVal}
                                    onChange={(e) => {
                                      const val = formatNumberWithCommas(e.target.value);
                                      setEditProdOriginalPriceVal(val);
                                      const origNum = parseFloat(val.replace(/,/g, ''));
                                      const curNum = parseFloat((editProdPrice || editProdPriceVal).replace(/,/g, ''));
                                      if (origNum > 0 && curNum > 0 && origNum > curNum) {
                                        const pct = Math.round(((origNum - curNum) / origNum) * 100);
                                        setEditProdDiscountPercent(pct);
                                        if (!editProdDiscountBadge || editProdDiscountBadge.startsWith('خصم')) {
                                          setEditProdDiscountBadge(`خصم ${pct}% 🔥`);
                                        }
                                      }
                                    }}
                                    className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3 py-2 text-xs outline-none focus:border-rose-400 font-mono font-bold"
                                  />
                                </div>

                                <div className="space-y-1 text-right">
                                  <label className="text-[10px] text-rose-300 font-black">السعر الجديد (بعد الخصم) *</label>
                                  <input
                                    type="text"
                                    placeholder="مثال: 15,000"
                                    value={editProdPrice}
                                    onChange={(e) => {
                                      const val = formatNumberWithCommas(e.target.value);
                                      setEditProdPrice(val);
                                      setEditProdPriceVal(val);
                                      const newNum = parseFloat(val.replace(/,/g, '')) || 0;
                                      const origNum = parseFloat(editProdOriginalPriceVal.replace(/,/g, '')) || 0;
                                      if (origNum > 0 && newNum > 0 && origNum > newNum) {
                                        const pct = Math.round(((origNum - newNum) / origNum) * 100);
                                        setEditProdDiscountPercent(pct);
                                        if (!editProdDiscountBadge || editProdDiscountBadge.startsWith('خصم')) {
                                          setEditProdDiscountBadge(`خصم ${pct}% 🔥`);
                                        }
                                      }
                                    }}
                                    className="w-full bg-[#110207] text-rose-300 rounded-xl border border-rose-500/40 px-3 py-2 text-xs outline-none focus:border-rose-400 font-mono font-black"
                                  />
                                </div>

                                <div className="space-y-1 text-right">
                                  <label className="text-[10px] text-slate-300 font-black">نسبة التخفيض (%) *</label>
                                  <div className="relative">
                                    <input
                                      type="number"
                                      min="1"
                                      max="99"
                                      placeholder="مثال: 25"
                                      value={editProdDiscountPercent}
                                      onChange={(e) => {
                                        const pct = Number(e.target.value);
                                        setEditProdDiscountPercent(pct);
                                        const origNum = parseFloat(editProdOriginalPriceVal.replace(/,/g, '')) || 0;
                                        if (origNum > 0 && pct > 0 && pct < 100) {
                                          const newPriceCalc = Math.round(origNum * (1 - pct / 100));
                                          setEditProdPrice(formatNumberWithCommas(newPriceCalc.toString()));
                                          setEditProdPriceVal(formatNumberWithCommas(newPriceCalc.toString()));
                                          if (!editProdDiscountBadge || editProdDiscountBadge.startsWith('خصم')) {
                                            setEditProdDiscountBadge(`خصم ${pct}% 🔥`);
                                          }
                                        }
                                      }}
                                      className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3 py-2 text-xs outline-none focus:border-rose-400 font-bold"
                                    />
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-rose-400 font-black">%</span>
                                  </div>
                                </div>

                                <div className="space-y-1 text-right">
                                  <label className="text-[10px] text-slate-300 font-black">علامة وشارة الخصم</label>
                                  <input
                                    type="text"
                                    placeholder="مثال: خصم 25% 🔥 أو عرض خاص"
                                    value={editProdDiscountBadge}
                                    onChange={(e) => setEditProdDiscountBadge(e.target.value)}
                                    className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3 py-2 text-xs outline-none focus:border-rose-400 font-bold"
                                  />
                                </div>

                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                                <span className="text-[10px] text-slate-400 font-bold">نسب سريعة:</span>
                                {[10, 15, 20, 25, 30, 40, 50, 70].map((pct) => (
                                  <button
                                    key={pct}
                                    type="button"
                                    onClick={() => {
                                      setEditProdDiscountPercent(pct);
                                      setEditProdDiscountBadge(`خصم ${pct}% 🔥`);
                                      const origNum = parseFloat(editProdOriginalPriceVal.replace(/,/g, '')) || parseFloat((editProdPrice || editProdPriceVal).replace(/,/g, '')) || 10000;
                                      if (!editProdOriginalPriceVal) {
                                        setEditProdOriginalPriceVal(formatNumberWithCommas(origNum.toString()));
                                      }
                                      const calculatedNewPrice = Math.round(origNum * (1 - pct / 100));
                                      setEditProdPrice(formatNumberWithCommas(calculatedNewPrice.toString()));
                                      setEditProdPriceVal(formatNumberWithCommas(calculatedNewPrice.toString()));
                                    }}
                                    className="px-2.5 py-1 bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/25 rounded-lg text-[10px] font-black transition-all cursor-pointer"
                                  >
                                    {pct}%
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                         {/* Subcategory */}
                         <div className="space-y-1.5 text-right font-sans font-medium">
                           <div className="flex items-center justify-between font-sans">
                             <span className="text-[9px] text-slate-450 mt-1">تحديد فرع لإسناد المنتج إليه أو إنشاء فريد</span>
                             <label className="block text-[11px] font-bold text-slate-355 font-sans">الفئة الفرعية (الفرع المعين بالمتجر)</label>
                           </div>

                           <select
                             className="w-full bg-[#080d2c] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:ring-1 focus:ring-amber-500 text-right cursor-pointer font-medium"
                             value={customSubEnabledEdit ? '__custom__' : (editProdSubcategory || '')}
                             onChange={(e) => {
                               const val = e.target.value;
                               if (val === '__custom__') {
                                 setCustomSubEnabledEdit(true);
                                 setEditProdSubcategory('');
                               } else {
                                 setCustomSubEnabledEdit(false);
                                 setEditProdSubcategory(val);
                               }
                             }}
                           >
                             <option value="">-- جعل المنتج قسم رئيسي (بدون فئة فرعية) --</option>
                             
                             {/* List of currently existing branches within the main category */}
                             {(() => {
                               const existingSubs = getExistingSubcategories(editProdCategory);
                               if (existingSubs.length === 0) return null;
                               return (
                                 <optgroup label="الفروع المتوفرة حالياً في هذا القسم">
                                   {existingSubs.map((sub) => {
                                     const label = customSubcategoryLabels[sub] || SUBCATEGORIES_LABELS[sub] || sub;
                                     return (
                                       <option key={sub} value={sub}>
                                         {label} ({sub})
                                       </option>
                                     );
                                   })}
                                 </optgroup>
                               );
                             })()}

                             <option value="__custom__">✍️ + إضافة وتسمية فرع جديد بالكامل (كتابة معرّف جديد)...</option>
                           </select>

                           {/* If custom subcategory edit is enabled, show the text input for code entry */}
                           {customSubEnabledEdit && (
                             <div className="mt-2 text-right bg-slate-950/25 p-3.5 rounded-xl border border-white/5 animate-zoom-in space-y-2">
                               <div className="flex justify-between items-center">
                                 <span className="text-[9px] text-amber-500 font-extrabold">يرجى كتابة معرّف فريد للفرع (أحرف إنجليزية صغيرة مع شرطة سفلية)</span>
                                 <span className="text-[10px] text-slate-200 font-bold">اسم معرّف الفرع الجديد:</span>
                               </div>
                               <input
                                 type="text"
                                 placeholder="مثال: cod_mobile_packages"
                                 className="w-full bg-[#0d1233] text-amber-500 rounded-lg border border-white/10 px-3.5 py-2 text-xs font-mono font-bold text-left outline-none focus:border-amber-400"
                                 value={editProdSubcategory}
                                 onChange={(e) => setEditProdSubcategory(e.target.value)}
                               />
                             </div>
                           )}
                         </div>

                        {/* Image URL with file reader fallback */}
                        <div className="space-y-1.5 text-right font-sans font-medium">
                          <div className="flex items-center justify-between">
                            <label className="block text-[10px] bg-[#0d143c] border border-white/15 px-2 py-0.5 rounded cursor-pointer text-slate-300 hover:text-amber-400 font-sans">
                              <span>تحميل صورة مخصصة 📁</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      if (typeof reader.result === 'string') {
                                        setEditProdImage(reader.result);
                                        showToast('تم تحميل ومعالجة صورة المنتج بنجاح 📱');
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                            <label className="block text-[11px] font-bold text-slate-300 font-sans">صورة كفر المنتج (رابط)</label>
                          </div>
                          <input
                            type="text"
                            className="w-full bg-[#080d2c] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-amber-500 font-sans text-left font-mono"
                            value={editProdImage}
                            onChange={(e) => setEditProdImage(e.target.value)}
                          />
                        </div>

                      </div>

                      {/* DISPLAY STYLE & SALES ICON SELECTORS */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/20 p-4 rounded-xl border border-white/5 text-right font-sans">
                        <div className="space-y-1.5 text-right font-sans">
                          <label className="text-[10px] text-slate-400 font-black uppercase font-sans">نمط شكل عرض علبة الشحن 🎨</label>
                          <select
                            className="w-full bg-[#080d2c] text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold cursor-pointer transition-colors text-right"
                            value={editProdDisplayStyle}
                            onChange={(e) => setEditProdDisplayStyle(e.target.value as 'standard' | 'glass' | 'image_only' | 'neon_vip')}
                          >
                            <option value="standard">بطاقة توصيف تقليدية (البكج العادي مع كتابة طويلة وصورة متحركة) 📄</option>
                            <option value="glass">بطاقة شحن زجاجية مضيئة (مثل شدات ببجي، وتيك توك، ولودو) ✨</option>
                            <option value="image_only">بطاقة صورة فقط داخل إطار زجاجي احترافي (الضغط يفتح التفاصيل) 🖼️</option>
                            <option value="neon_vip">بطاقة VIP مضيئة بالنيون واللمعان الكوني (عرض مميز خاص) 🌟</option>
                          </select>
                        </div>

                        <div className="space-y-1.5 text-right font-sans">
                          <label className="text-[10px] text-slate-400 font-black uppercase font-sans">رمز أيقونة المبيعات المعروض بالبطاقة الزجاجية 🪙</label>
                          <select
                            className="w-full bg-[#080d2c] text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold cursor-pointer transition-colors text-right"
                            value={editProdSalesIcon}
                            disabled={editProdDisplayStyle !== 'glass' && editProdDisplayStyle !== 'neon_vip'}
                            onChange={(e) => setEditProdSalesIcon(e.target.value)}
                          >
                            <option value="🪙">🪙 شدات / ذهب / كوينز عام</option>
                            <option value="💎">💎 جواهر شحن / ماسات يلا لودو</option>
                            <option value="⚽">⚽ كوينزات رياضية PES / FC</option>
                            <option value="🧱">🧱 مكعبات روبوكس Roblox</option>
                            <option value="🍿">🍿 اشتراك بلس / فيلم / نتفليكس</option>
                            <option value="🔑">🔑 كرت شحن / رموز / بطاقة ومفتاح</option>
                            <option value="📺">📺 بث مباشر / برامج وتطبيقات</option>
                            <option value="⭐">⭐ نجوم تليغرام / رشق ونقاط مميزة</option>
                          </select>
                        </div>
                      </div>

                      {/* EDIT PRODUCT TYPE FILTER SELECTOR */}
                      <div className="bg-slate-950/20 p-4 rounded-xl border border-white/5 text-right font-sans space-y-1.5 flex flex-col justify-end">
                        <div className="flex justify-between items-center font-sans">
                          <span className="text-[9px] text-amber-500 font-bold">
                            الاسم الدقيق للتبويب (مثل: ذهب يلا لودو 🪙 أو جواهر يلا لودو 💎)
                          </span>
                          <label className="text-[10px] text-slate-400 font-black uppercase font-sans">
                            التبويب الداخلي / فلتر التصفية لمنتجات هذا الفرع (اختياري) 🏷️
                          </label>
                        </div>
                        <input
                          type="text"
                          placeholder="سيتم تجميع المنتجات التي لها نفس الاسم في تبويب واحد تلقائي"
                          className="w-full bg-[#080d2c] text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold text-right"
                          value={editProdType}
                          onChange={(e) => setEditProdType(e.target.value)}
                        />
                      </div>

                      {/* EDIT AFFILIATED INVESTOR STORE SELECTOR */}
                      <div className="bg-slate-950/20 p-4 rounded-xl border border-white/5 text-right font-sans space-y-1.5 font-sans">
                        <label className="text-[10px] text-slate-400 font-black uppercase block">تابع لمتجر مستثمر شريك ؟ (اختياري) 🏪</label>
                        <select
                          className="w-full bg-[#080d2c] text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 font-bold cursor-pointer transition-colors text-right"
                          value={editProdStoreId}
                          onChange={(e) => setEditProdStoreId(e.target.value)}
                        >
                          <option value="">-- متجر نيو فون الرئيسي (المتجر الرسمي الأساسي لخدمات نيو فون) --</option>
                          {investorStores.map(store => (
                            <option key={store.id} value={store.id}>متجر المستثمر: {store.name} (المالك: {store.ownerName}) 🏪</option>
                          ))}
                        </select>
                        <span className="text-[9px] text-slate-405 block leading-relaxed mt-1">
                          💡 تلميح: ستقوم المنصة بعرض وتصنيف هذا المنتج كلياً وبشكل حصري في متجر هذا المستثمر الفرعي فقط.
                        </span>
                      </div>

                      <div className="space-y-1.5 text-right font-sans animate-fade-in">
                        <label className="text-[10px] text-slate-400 font-black uppercase font-sans">الوصف التفصيلي للمنتج والكلام *</label>
                        <textarea
                          required
                          placeholder="اكتب الكلام والتفاصيل والضمان والشحن الذي سيظهر للزبائن..."
                          rows={2}
                          className="w-full bg-[#080d2c] text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:ring-1 focus:ring-amber-500 transition-colors text-right font-medium"
                          value={editProdDescription}
                          onChange={(e) => setEditProdDescription(e.target.value)}
                        />
                      </div>

                      {/* REQUIREMENTS CONFIGURATION (CHECKBOXES) */}
                      <div className="bg-slate-950/20 p-4 rounded-xl border border-white/5 space-y-3.5 text-right font-sans">
                        <span className="block text-[10px] text-amber-500 font-black uppercase font-sans font-sans">متطلبات الخيار ومطاليب الزبائن 🛠️</span>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* ID Option */}
                          <div className="flex items-center justify-between font-sans">
                            <input
                              type="checkbox"
                              id="edit_field_player_id"
                              className="w-4 h-4 accent-amber-500"
                              checked={editProdRequiresFields.includes('player_id')}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                if (checked) {
                                  setEditProdRequiresFields([...editProdRequiresFields, 'player_id']);
                                } else {
                                  setEditProdRequiresFields(editProdRequiresFields.filter(f => f !== 'player_id'));
                                }
                              }}
                            />
                            <label htmlFor="edit_field_player_id" className="cursor-pointer font-medium text-slate-300">
                              معرف اللاعب الفعلي باللعبة (ID) 🆔
                            </label>
                          </div>

                          {/* Player name option */}
                          <div className="flex items-center justify-between font-sans">
                            <input
                              type="checkbox"
                              id="edit_field_player_name"
                              className="w-4 h-4 accent-amber-500"
                              checked={editProdRequiresFields.includes('player_name')}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                if (checked) {
                                  setEditProdRequiresFields([...editProdRequiresFields, 'player_name']);
                                } else {
                                  setEditProdRequiresFields(editProdRequiresFields.filter(f => f !== 'player_name'));
                                }
                              }}
                            />
                            <label htmlFor="edit_field_player_name" className="cursor-pointer font-medium text-slate-300">
                              اسم اللاعب الفعلي داخل اللعبة بالإنكليزي 🔤
                            </label>
                          </div>

                          {/* Phone number option */}
                          <div className="flex items-center justify-between font-sans">
                            <input
                              type="checkbox"
                              id="edit_field_phone"
                              className="w-4 h-4 accent-amber-500"
                              checked={editProdRequiresFields.includes('phone')}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                if (checked) {
                                  setEditProdRequiresFields([...editProdRequiresFields, 'phone']);
                                } else {
                                  setEditProdRequiresFields(editProdRequiresFields.filter(f => f !== 'phone'));
                                }
                              }}
                            />
                            <label htmlFor="edit_field_phone" className="cursor-pointer font-medium text-slate-300">
                              رقم الهاتف لمتابعة الشحن والتثبيت (واتساب) 📱
                            </label>
                          </div>
                        </div>

                        {/* Custom requirement additions */}
                        <div className="pt-2 border-t border-white/5 space-y-2 text-right">
                          <span className="block text-[10px] text-slate-400 font-sans font-sans">إضافة حقل نصي مخصص ومزامنته للزبون:</span>
                          <div className="flex items-center gap-2 font-sans font-medium">
                            <input
                              type="text"
                              className="flex-1 bg-[#080d2c] border border-white/10 rounded-xl px-2.5 py-1.5 text-[10px] text-white outline-none focus:border-amber-500 text-right"
                              placeholder="مثال: البريد الإلكتروني أو حساب اللعبة"
                              value={newFieldInput}
                              onChange={(e) => setNewFieldInput(e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!newFieldInput.trim()) return;
                                setEditProdRequiresFields([...editProdRequiresFields, newFieldInput.trim()]);
                                setNewFieldInput('');
                              }}
                              className="px-3 py-1.5 bg-slate-800 text-amber-500 hover:bg-slate-700 rounded-lg text-[10px] font-bold transition-colors"
                            >
                              إضافة حقل
                            </button>
                          </div>

                          {/* Render custom input checkboxes */}
                          <div className="flex flex-wrap gap-1.5 pt-1.5 justify-end font-sans font-medium">
                            {editProdRequiresFields.filter(f => f !== 'player_id' && f !== 'player_name' && f !== 'phone').map(f => (
                              <span key={f} className="inline-flex items-center gap-1 bg-[#080d2c] text-slate-300 text-[9px] font-bold px-2 py-1 rounded-md border border-white/5 font-sans">
                                <button
                                  type="button"
                                  onClick={() => setEditProdRequiresFields(editProdRequiresFields.filter(field => field !== f))}
                                  className="text-rose-400 hover:text-rose-500 font-extrabold"
                                >
                                  ×
                                </button>
                                <span>{f}</span>
                              </span>
                            ))}
                          </div>
                        </div>

                      </div>

                      {/* Submit and Delete controls */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5 pt-6 text-right">
                        {/* Delete Product */}
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(selectedProductToEdit.id, selectedProductToEdit.name)}
                          className="px-5 py-2.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/20 text-rose-450 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer font-sans"
                        >
                          <Trash2 size={14} />
                          <span>حذف هذا المنتج تماماً من المتجر 🗑️</span>
                        </button>

                        {/* Save Edits button */}
                        <button
                          type="submit"
                          className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black shadow-lg shadow-amber-500/15 flex items-center gap-2 cursor-pointer transition-colors font-sans"
                        >
                          <Check size={15} />
                          <span>تحديث وحفظ كافة تعديلات الخدمة 💾</span>
                        </button>
                      </div>

                    </form>
                  )}
                </div>
              </div>
            )}

        {/* TAB: DISCOUNTS & SPECIAL OFFERS (قسم الخصومات والتخفيضات) */}
        {activeTab === 'discounts' && (
          <div className="space-y-5 animate-fade-in" dir="rtl">
            {/* Tab Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-rose-500/20 pb-4">
              <div className="text-right space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    <Percent size={20} />
                  </div>
                  <h2 className="text-xl font-black text-white">إدارة الخصومات والتخفيضات الكبرى 🏷️🔥</h2>
                </div>
                <p className="text-xs text-slate-300">
                  اختر أي منتج في المتجر وعمل خصم فوري له، وتحديد السعر القديم والجديد ونسبة التخفيض وشارة العرض، أو تصفح كافة المنتجات المخفضة.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-black">
                  {products.filter(p => p.hasDiscount === true || (p.originalPrice && p.originalPrice > p.price)).length} منتج مخفض حالياً 🏷️
                </span>
              </div>
            </div>

            {/* SECTION 1: DISCOUNT CREATOR / EDITOR FORM */}
            <form onSubmit={handleSaveDiscountSubmit} className="bg-slate-950/40 p-5 sm:p-6 rounded-3xl border border-rose-500/30 space-y-5 text-right shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="text-[11px] text-slate-400 font-bold">
                  الخطوة 1: اختر المنتج المراد تطبيق الخصم عليه
                </span>
                <h3 className="text-sm font-black text-rose-300 flex items-center gap-2">
                  <Tag size={16} />
                  <span>تطبيق أو تعديل خصم على منتج 🏷️</span>
                </h3>
              </div>

              {/* Product Selector Dropdown */}
              <div className="space-y-1.5 text-right">
                <label className="text-xs font-black text-slate-300 block">اختر المنتج من المتجر *</label>
                <select
                  value={discountSelectedProductId}
                  onChange={(e) => handleSelectProductForDiscount(e.target.value)}
                  className="w-full bg-[#110207] border border-rose-500/30 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-rose-400 cursor-pointer font-bold"
                >
                  <option value="">-- اضغط هنا لاختيار أي منتج في المتجر ({products.length} منتج متوفر) --</option>
                  {products.map(p => {
                    const hasDisc = p.hasDiscount === true || (p.originalPrice && p.originalPrice > p.price);
                    const catLabel = customSubcategoryLabels[p.subcategory || ''] || SUBCATEGORIES_LABELS[p.subcategory || ''] || p.category;
                    return (
                      <option key={p.id} value={p.id}>
                        {hasDisc ? '🔥 [عليه خصم] ' : ''}{p.name} - ({p.price.toLocaleString()} {p.currency}) [{catLabel}]
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Once a product is selected, display discount inputs */}
              {discountSelectedProductId && (() => {
                const selectedProd = products.find(p => p.id === discountSelectedProductId);
                if (!selectedProd) return null;

                const curOrigNum = parseFloat(discountOriginalPriceVal.replace(/,/g, '')) || 0;
                const curNewNum = parseFloat(discountNewPriceVal.replace(/,/g, '')) || 0;
                const savings = (curOrigNum > curNewNum && curNewNum > 0) ? curOrigNum - curNewNum : 0;
                const calculatedPct = (curOrigNum > curNewNum && curOrigNum > 0) 
                  ? Math.round((savings / curOrigNum) * 100) 
                  : 0;

                const currentlyHasActiveDiscount = selectedProd.hasDiscount === true || (selectedProd.originalPrice && selectedProd.originalPrice > selectedProd.price);

                return (
                  <div className="space-y-5 animate-fade-in pt-2">
                    
                    {/* Selected Product Quick Info Card */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-black/40 border border-white/10">
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <img
                          src={selectedProd.image}
                          alt={selectedProd.name}
                          loading="lazy"
                          decoding="async"
                          className="w-14 h-14 object-cover rounded-xl border border-white/10 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="text-right">
                          <h4 className="text-sm font-black text-white">{selectedProd.name}</h4>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            السعر الحالي بالمتجر: <span className="text-amber-400 font-bold">{selectedProd.price.toLocaleString()} {selectedProd.currency}</span>
                          </span>
                        </div>
                      </div>

                      <div className="self-end sm:self-center">
                        {currentlyHasActiveDiscount ? (
                          <div className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-black flex items-center gap-1.5 animate-pulse">
                            <Flame size={13} className="text-amber-400" />
                            <span>الخصم مفعل حالياً على هذا المنتج</span>
                          </div>
                        ) : (
                          <div className="px-3 py-1 rounded-full bg-white/5 text-slate-400 border border-white/10 text-xs font-bold">
                            المنتج بالسعر العادي بدون خصم
                          </div>
                        )}
                      </div>
                    </div>

                    {/* DISCOUNT INPUT FIELDS GRID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      {/* 1. السعر القديم / الأصلي */}
                      <div className="space-y-1.5 text-right">
                        <label className="text-xs font-black text-slate-200 block">
                          السعر القديم (قبل الخصم) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="مثال: 25,000"
                          value={discountOriginalPriceVal}
                          onChange={(e) => {
                            const val = formatNumberWithCommas(e.target.value);
                            setDiscountOriginalPriceVal(val);
                            const origNum = parseFloat(val.replace(/,/g, ''));
                            const newNum = parseFloat(discountNewPriceVal.replace(/,/g, ''));
                            if (origNum > 0 && newNum > 0 && origNum > newNum) {
                              const pct = Math.round(((origNum - newNum) / origNum) * 100);
                              setDiscountPercentVal(pct);
                              if (!discountBadgeVal || discountBadgeVal.startsWith('خصم')) {
                                setDiscountBadgeVal(`خصم ${pct}% 🔥`);
                              }
                            }
                          }}
                          className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3.5 py-2.5 text-xs outline-none focus:border-rose-400 font-mono font-bold"
                        />
                      </div>

                      {/* 2. السعر الجديد بعد الخصم */}
                      <div className="space-y-1.5 text-right">
                        <label className="text-xs font-black text-rose-300 block">
                          السعر الجديد (بعد الخصم) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="مثال: 18,750"
                          value={discountNewPriceVal}
                          onChange={(e) => {
                            const val = formatNumberWithCommas(e.target.value);
                            setDiscountNewPriceVal(val);
                            const newNum = parseFloat(val.replace(/,/g, ''));
                            const origNum = parseFloat(discountOriginalPriceVal.replace(/,/g, ''));
                            if (origNum > 0 && newNum > 0 && origNum > newNum) {
                              const pct = Math.round(((origNum - newNum) / origNum) * 100);
                              setDiscountPercentVal(pct);
                              if (!discountBadgeVal || discountBadgeVal.startsWith('خصم')) {
                                setDiscountBadgeVal(`خصم ${pct}% 🔥`);
                              }
                            }
                          }}
                          className="w-full bg-[#110207] text-rose-300 rounded-xl border border-rose-500/40 px-3.5 py-2.5 text-xs outline-none focus:border-rose-400 font-mono font-black"
                        />
                      </div>

                      {/* 3. نسبة التخفيض */}
                      <div className="space-y-1.5 text-right">
                        <label className="text-xs font-black text-slate-200 block">
                          نسبة التخفيض (%) *
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="1"
                            max="99"
                            placeholder="مثال: 25"
                            value={discountPercentVal}
                            onChange={(e) => {
                              const pct = Number(e.target.value);
                              setDiscountPercentVal(pct);
                              const origNum = parseFloat(discountOriginalPriceVal.replace(/,/g, ''));
                              if (origNum > 0 && pct > 0 && pct < 100) {
                                const newPriceCalc = Math.round(origNum * (1 - pct / 100));
                                setDiscountNewPriceVal(formatNumberWithCommas(newPriceCalc.toString()));
                                if (!discountBadgeVal || discountBadgeVal.startsWith('خصم')) {
                                  setDiscountBadgeVal(`خصم ${pct}% 🔥`);
                                }
                              }
                            }}
                            className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3.5 py-2.5 text-xs outline-none focus:border-rose-400 font-bold"
                          />
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-rose-400 font-black">%</span>
                        </div>
                      </div>

                      {/* 4. شارة وعلامة الخصم */}
                      <div className="space-y-1.5 text-right">
                        <label className="text-xs font-black text-slate-200 block">
                          علامة وشارة الخصم
                        </label>
                        <input
                          type="text"
                          placeholder="مثال: خصم 25% 🔥 أو عرض خاص"
                          value={discountBadgeVal}
                          onChange={(e) => setDiscountBadgeVal(e.target.value)}
                          className="w-full bg-[#110207] text-white rounded-xl border border-rose-500/30 px-3.5 py-2.5 text-xs outline-none focus:border-rose-400 font-bold"
                        />
                      </div>

                    </div>

                    {/* Quick Percentage Presets Buttons */}
                    <div className="flex items-center gap-2 flex-wrap bg-black/30 p-3 rounded-2xl border border-white/5">
                      <span className="text-xs text-slate-300 font-black">اختيار نسبة سريعة:</span>
                      {[10, 15, 20, 25, 30, 40, 50, 70].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleApplyDiscountPreset(preset)}
                          className="px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-black transition-all cursor-pointer active:scale-95"
                        >
                          {preset}%-
                        </button>
                      ))}
                    </div>

                    {/* Savings Summary Banner */}
                    {savings > 0 && (
                      <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold text-emerald-400">
                        <div className="flex items-center gap-2">
                          <Check size={16} />
                          <span>معاينة الخصم: الزبون سيوفر {savings.toLocaleString()} د.ع بنسبة تخفيض {calculatedPct}%</span>
                        </div>
                        <div className="text-[11px] text-slate-300">
                          من <span className="line-through">{curOrigNum.toLocaleString()}</span> إلى <span className="text-emerald-400 font-black">{curNewNum.toLocaleString()} د.ع</span>
                        </div>
                      </div>
                    )}

                    {/* Form Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          className="px-6 py-3 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white rounded-xl text-xs font-black shadow-lg shadow-rose-900/40 cursor-pointer active:scale-95 transition-all flex items-center gap-2"
                        >
                          <Check size={16} />
                          <span>تطبيق وحفظ الخصم على المنتج 🏷️✨</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectProductForDiscount('')}
                          className="px-4 py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-all"
                        >
                          إلغاء التحديد
                        </button>
                      </div>

                      {currentlyHasActiveDiscount && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDiscountAction(discountSelectedProductId)}
                          className="px-4 py-3 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center gap-1.5 active:scale-95"
                        >
                          <Trash2 size={14} />
                          <span>إلغاء الخصم واسترجاع السعر الأصلي ❌</span>
                        </button>
                      )}
                    </div>

                  </div>
                );
              })()}
            </form>

            {/* SECTION 2: LIST OF ALL CURRENTLY DISCOUNTED PRODUCTS */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Flame size={18} className="text-rose-400" />
                  <h3 className="text-base font-black text-white">المنتجات التي تحتوي على خصم حالياً بالمتجر</h3>
                </div>

                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="ابحث في المنتجات المخفضة..."
                    value={discountSearchQuery}
                    onChange={(e) => setDiscountSearchQuery(e.target.value)}
                    className="w-full bg-[#110207] text-white border border-rose-900/40 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-rose-400 font-bold"
                  />
                </div>
              </div>

              {(() => {
                const discountedList = products.filter(p => {
                  const hasDisc = p.hasDiscount === true || (p.originalPrice && p.originalPrice > p.price);
                  if (!hasDisc) return false;
                  if (discountSearchQuery.trim()) {
                    const q = discountSearchQuery.toLowerCase();
                    return p.name.toLowerCase().includes(q) || (p.discountBadge && p.discountBadge.toLowerCase().includes(q));
                  }
                  return true;
                });

                if (discountedList.length === 0) {
                  return (
                    <div className="p-8 text-center bg-slate-950/20 border border-white/5 rounded-2xl space-y-2">
                      <p className="text-xs text-slate-400 font-bold">لا توجد منتجات تحتوي على خصم حالياً.</p>
                      <p className="text-[11px] text-slate-300">استخدم النموذج أعلاه لاختيار أي منتج وإضافة خصم له بسهولة.</p>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {discountedList.map(prod => {
                      const orig = prod.originalPrice || Math.round(prod.price * 1.25);
                      const pct = prod.discountPercent || Math.round(((orig - prod.price) / orig) * 100);
                      const saving = orig - prod.price;

                      return (
                        <div
                          key={prod.id}
                          className="bg-[#19030b] border border-rose-500/25 hover:border-rose-500/50 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-lg transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              loading="lazy"
                              decoding="async"
                              className="w-14 h-14 object-cover rounded-xl border border-white/10 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 text-right space-y-1">
                              <h4 className="text-xs font-black text-white line-clamp-1">{prod.name}</h4>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="line-through text-slate-400 text-[11px] font-bold">
                                  {orig.toLocaleString()} {prod.currency}
                                </span>
                                <span className="text-rose-400 font-black text-xs">
                                  {prod.price.toLocaleString()} {prod.currency}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 pt-0.5">
                                <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-black">
                                  {prod.discountBadge || `خصم ${pct}% 🔥`}
                                </span>
                                {saving > 0 && (
                                  <span className="text-[10px] text-emerald-400 font-bold">
                                    توفير {saving.toLocaleString()} {prod.currency}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectProductForDiscount(prod.id);
                                window.scrollTo({ top: 300, behavior: 'smooth' });
                              }}
                              className="flex-1 py-1.5 px-3 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/25 rounded-xl text-[11px] font-black transition-all cursor-pointer flex items-center justify-center gap-1"
                            >
                              <span>تعديل الخصم ✏️</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRemoveDiscountAction(prod.id)}
                              className="py-1.5 px-3 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/25 rounded-xl text-[11px] font-black transition-all cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Trash2 size={13} />
                              <span>إلغاء الخصم</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

          </div>
        )}

                {/* TAB 1.8: CATEGORIES MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="space-y-10">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4 text-right justify-end font-sans font-medium">
              <h2 className="text-lg font-black text-white">إضافة وتعديل الأقسام الرئيسية والفرعية للموقع 📁</h2>
              <Layers className="text-amber-500 shrink-0" size={20} />
            </div>

            <p className="text-slate-400 text-xs leading-relaxed text-right md:-mt-6 font-sans">
              تتيح لك هذه اللوحة التحكم الكامل في قائمة الأقسام المعروضة بالكامل في القائمة الجانبية (Sidebar) للموقع. يمكنك إنشاء أقسام جديدة، ترتيب ظهور الأقسام، أو حذفها نهائياً.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
              
              <div className="space-y-6 lg:col-span-1 h-fit font-sans">
                {/* Add New Category form card */}
                <div className="bg-slate-950/20 p-5 rounded-2xl border border-white/5 space-y-4 text-right">
                  <h3 className="text-sm font-black text-amber-400 flex items-center justify-end gap-1.5 border-b border-white/5 pb-2">
                    <span>إضافة قسم رئيسي جديد للموقع 🆕</span>
                  </h3>
                  
                  <form onSubmit={handleAddCategory} className="space-y-4 font-sans font-medium">
                    {/* Category ID */}
                    <div className="space-y-1 text-right">
                      <label className="block text-[11px] font-bold text-slate-350">معرف القسم بالشريط (ID بالإنجليزية أحرف صغيرة) *</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: app_plus"
                        className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-amber-500 text-left font-mono"
                        value={newCatId}
                        onChange={(e) => setNewCatId(e.target.value)}
                      />
                    </div>

                    {/* Category label */}
                    <div className="space-y-1 text-right">
                      <label className="block text-[11px] font-bold text-slate-350">الاسم العربي المعروض للزوار *</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: باقات شحن نيو فون"
                        className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-300 placeholder:text-slate-500 outline-none focus:border-amber-500 text-right"
                        value={newCatLabel}
                        onChange={(e) => setNewCatLabel(e.target.value)}
                      />
                    </div>

                    {/* Has Subcategory checkpoint */}
                    <div className="flex items-center justify-between bg-slate-900/40 p-3 rounded-xl border border-white/5">
                      <input
                        type="checkbox"
                        id="newCatHasSub"
                        className="w-4 h-4 accent-amber-500 cursor-pointer"
                        checked={newCatHasSub}
                        onChange={(e) => setNewCatHasSub(e.target.checked)}
                      />
                      <label htmlFor="newCatHasSub" className="text-xs text-slate-300 cursor-pointer select-none">
                        هل يحتوي هذا القسم على فروع داخلية (أقسام فرعية)؟
                      </label>
                    </div>

                    {/* CSV list of subs if checked */}
                    {newCatHasSub && (
                      <div className="space-y-1 text-right animate-fade-in">
                        <div className="flex flex-col text-right">
                          <label className="text-[11px] font-bold text-slate-350">معرّفات الفروع الداخلية (مفصولة بفواصل) *</label>
                          <span className="text-[9px] text-slate-400 mt-1">اكتب معرفات بالانجليزية مثل: ps, xbox, pc</span>
                        </div>
                        <input
                          type="text"
                          required={newCatHasSub}
                          placeholder="app_1, app_2, app_3"
                          className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-400 placeholder:text-slate-500 outline-none focus:border-amber-500 text-left font-mono"
                          value={newCatSubs}
                          onChange={(e) => setNewCatSubs(e.target.value)}
                        />
                      </div>
                    )}

                    {/* Submit button */}
                    <div>
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 font-extrabold text-[#05091a] rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-amber-500/10 transition-colors"
                      >
                        <Plus size={14} />
                        <span>إنشاء وحفظ القسم للخط ⚡</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Add New Subcategory / Branch form card */}
                <div className="bg-slate-950/20 p-5 rounded-2xl border border-white/5 space-y-4 text-right">
                  <h3 className="text-sm font-black text-emerald-400 flex items-center justify-end gap-1.5 border-b border-white/5 pb-2">
                    <span>إضافة فرع داخلي لقسم جديد أو موجود 🌿</span>
                  </h3>
                  
                  <form onSubmit={handleAddSubcategory} className="space-y-4 font-sans font-medium">
                    {/* Choose connection style */}
                    <div className="space-y-1.5 text-right font-sans">
                      <label className="block text-[11px] font-bold text-slate-350">طريقة ربط الفرع للقسم *</label>
                      <div className="flex flex-wrap gap-2 justify-end">
                        <button
                          type="button"
                          className={`py-1.5 px-3 rounded-lg text-[10px] sm:text-xs font-bold transition-all border ${
                            newSubcTargetType === 'existing'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                          }`}
                          onClick={() => setNewSubcTargetType('existing')}
                        >
                          أربطه بقسم موجود مسبقاً
                        </button>
                        <button
                          type="button"
                          className={`py-1.5 px-3 rounded-lg text-[10px] sm:text-xs font-bold transition-all border ${
                            newSubcTargetType === 'new'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                          }`}
                          onClick={() => setNewSubcTargetType('new')}
                        >
                          تأسيس قسم رئيسي جديد له
                        </button>
                      </div>
                    </div>

                    {/* Pre-existing category list dropdown */}
                    {newSubcTargetType === 'existing' && (
                      <div className="space-y-1 text-right animate-fade-in">
                        <label className="block text-[11px] font-bold text-slate-350">اختر القسم الرئيسي المستهدف *</label>
                        <select
                          className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500 text-right cursor-pointer"
                          value={newSubcParentCatId}
                          onChange={(e) => setNewSubcParentCatId(e.target.value)}
                          required={newSubcTargetType === 'existing'}
                        >
                          <option value="">-- اختر القسم الرئيسي المستهدف --</option>
                          {categoriesOrder.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.label} ({cat.id})</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Create new parent category if new selected */}
                    {newSubcTargetType === 'new' && (
                      <div className="space-y-3 bg-slate-900/40 p-3 rounded-xl border border-white/5 animate-fade-in text-right">
                        <span className="text-[10px] text-amber-400 font-black block">تفاصيل القسم الرئيسي السوبر الجديد:</span>
                        
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-400">معرف القسم الرئيسي الجديد (ID بالإنجليزية) *</label>
                          <input
                            type="text"
                            required={newSubcTargetType === 'new'}
                            placeholder="مثال: custom_cards"
                            className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 text-left font-mono"
                            value={newSubcNewParentCatId}
                            onChange={(e) => setNewSubcNewParentCatId(e.target.value)}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-400">اسم القسم الرئيسي الجديد بالعربية *</label>
                          <input
                            type="text"
                            required={newSubcTargetType === 'new'}
                            placeholder="مثال: بطاقات شحن منوعة"
                            className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-amber-300 placeholder:text-slate-500 outline-none focus:border-emerald-500 text-right"
                            value={newSubcNewParentCatLabel}
                            onChange={(e) => setNewSubcNewParentCatLabel(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    {/* New Subcategory / Branch detail */}
                    <div className="space-y-3 bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10 text-right font-sans">
                      <span className="text-[10px] text-emerald-400 font-black block">معلومات الفرع الجديد:</span>
                      
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-400">معرف الفرع الجديد (ID بالإنجليزية فريد) *</label>
                        <input
                          type="text"
                          required
                          placeholder="مثال: razer_gold"
                          className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-emerald-300 placeholder:text-slate-500 outline-none focus:border-emerald-500 text-left font-mono"
                          value={newSubcId}
                          onChange={(e) => setNewSubcId(e.target.value)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-400">الاسم العربي للفرع الجديد المعروض للعملاء *</label>
                        <input
                          type="text"
                          required
                          placeholder="مثال: ريزر جولد 🪙"
                          className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-emerald-300 placeholder:text-slate-500 outline-none focus:border-emerald-500 text-right"
                          value={newSubcLabel}
                          onChange={(e) => setNewSubcLabel(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 font-extrabold text-[#05091a] rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/10 transition-colors"
                    >
                      <Plus size={14} />
                      <span>حفظ وإضافة هذا الفرع للموقع 🚀</span>
                    </button>
                  </form>
                </div>

                {/* Part 1.5: Translate Branch/Subcategory Title */}
                <div className="bg-slate-950/20 p-5 rounded-2xl border border-white/5 space-y-4 text-right font-sans">
                  <h3 className="text-sm font-black text-amber-500 flex items-center justify-end gap-1.5 border-b border-white/5 pb-2 font-sans">
                    <span>تعريب مسميات الفروع / الأقسام الفرعية 🗣️</span>
                  </h3>
                  <p className="text-slate-400 text-[10px] leading-relaxed">
                    هنا يمكنك ترجمة أو تغيير الاسم العربي لأي فئة فرعية قمت بكتابتها بالإنجليزية في المنتجات (مثل xbox ليكون "اكس بوكس 💚").
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!translateSubcId) return;
                      updateSubcategoryLabel(translateSubcId.trim(), translateSubcLabel.trim());
                      setTranslateSubcId('');
                      setTranslateSubcLabel('');
                      showToast('تم حفظ التسمية العربية للفرع بنجاح 💾');
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5 text-right font-sans">
                      <label className="block text-[11px] font-bold text-slate-300 font-sans">المعرف الفرعي بالإنجليزية (مثل: pubg) *</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: pubg"
                        className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-400 outline-none focus:border-amber-500 text-left font-mono font-bold"
                        value={translateSubcId}
                        onChange={(e) => setTranslateSubcId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5 text-right font-sans">
                      <label className="block text-[11px] font-bold text-slate-300 font-sans">الاسم العربي المطلوب عرضه للزبائن *</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: ببجي موبايل 🔫"
                        className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500 text-right font-sans"
                        value={translateSubcLabel}
                        onChange={(e) => setTranslateSubcLabel(e.target.value)}
                      />
                    </div>
                    <div>
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 font-extrabold text-[#05091a] rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-amber-500/10 transition-colors"
                      >
                        <Plus size={14} />
                        <span>تثبيت التسمية العربية للفرع ⚡</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Existing Categories list card */}
              <div className="bg-slate-950/20 p-5 rounded-2xl border border-white/5 space-y-4 text-right lg:col-span-2">
                <h3 className="text-sm font-black text-amber-400 border-b border-white/5 pb-2">
                  أقسام نيو فون الحالية وترتيبها في الموقع 📱
                </h3>

                <div className="space-y-4">
                  {categoriesOrder.map((cat, index) => {
                    const isEditing = editingCatId === cat.id;

                    return (
                      <div
                        key={cat.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isEditing
                            ? 'bg-amber-500/5 border-amber-500/30'
                            : 'bg-slate-900/30 border-white/5 hover:border-white/10'
                        }`}
                      >
                        {isEditing ? (
                          <div className="space-y-4 text-right">
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                              <span className="text-[10px] bg-amber-500/20 text-amber-400 font-mono px-2.5 py-0.5 rounded-full border border-amber-500/10">
                                تعديل القسم: {cat.id}
                              </span>
                              <span className="text-xs text-slate-400 font-bold">نمط تحرير تفاصيل القسم</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1 text-right">
                                <label className="block text-[10px] font-bold text-slate-400">الاسم العربي المعروض</label>
                                <input
                                  type="text"
                                  className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-amber-300 outline-none"
                                  value={editCatLabelInput}
                                  onChange={(e) => setEditCatLabelInput(e.target.value)}
                                />
                              </div>

                              <div className="space-y-1 text-right">
                                <label className="block text-[10px] font-bold text-slate-400">فروع داخلية؟</label>
                                <select
                                  className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                                  value={editCatHasSub ? 'yes' : 'no'}
                                  onChange={(e) => setEditCatHasSub(e.target.value === 'yes')}
                                >
                                  <option value="yes">نعم، يوجد فروع</option>
                                  <option value="no">لا، قسّم رئيسي سريع فقط</option>
                                </select>
                              </div>
                            </div>

                            {editCatHasSub && (
                              <div className="space-y-1 text-right animate-fade-in">
                                <label className="block text-[10px] font-bold text-slate-400">معرفات الفروع مفصولة بفواصل (e.g. pubg, itunes)</label>
                                <input
                                  type="text"
                                  className="w-full bg-[#0d143c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-amber-400 font-mono text-left"
                                  value={editCatSubsInput}
                                  onChange={(e) => setEditCatSubsInput(e.target.value)}
                                />
                              </div>
                            )}

                            <div className="flex gap-2 justify-end pt-2">
                              <button
                                onClick={() => setEditingCatId(null)}
                                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-350 hover:text-white rounded-lg text-xs"
                              >
                                إلغاء
                              </button>
                              <button
                                onClick={() => handleSaveEditCategory(cat.id)}
                                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-[#05091a] font-extrabold rounded-lg text-xs flex items-center gap-1 animate-pulse"
                              >
                                <Check size={12} />
                                <span>حفظ التعديلات الميدانية</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              {/* Ordering Actions */}
                              <div className="flex flex-col items-center gap-1">
                                <button
                                  onClick={() => handleMoveCategory(index, 'up')}
                                  disabled={index === 0}
                                  className={`p-1 rounded hover:bg-white/5 transition-colors ${
                                    index === 0 ? 'text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:text-emerald-400'
                                  }`}
                                  title="تحريك لأعلى"
                                >
                                  <ChevronLeft size={16} className="rotate-90" />
                                </button>
                                <button
                                  onClick={() => handleMoveCategory(index, 'down')}
                                  disabled={index === categoriesOrder.length - 1}
                                  className={`p-1 rounded hover:bg-white/5 transition-colors ${
                                    index === categoriesOrder.length - 1 ? 'text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:text-emerald-400'
                                  }`}
                                  title="تحريك لأسفل"
                                >
                                  <ChevronLeft size={16} className="-rotate-90" />
                                </button>
                              </div>

                              <div className="text-right text-sm">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-xs font-black text-white">{cat.label}</h4>
                                  <span className="text-[10px] bg-slate-950/60 text-slate-450 font-mono px-2 py-0.5 rounded-md border border-white/5">
                                    {cat.id}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1">
                                  {cat.hasSub ? (
                                    <span>يضم ({cat.subs?.length || 0}) فروع فرعية: <code className="text-amber-500/80 font-mono">{(cat.subs || []).join(', ')}</code></span>
                                  ) : (
                                    <span className="text-sky-400">قسم سريع ومباشر لا يحتوي فروعاً</span>
                                  )}
                                </p>
                              </div>
                            </div>

                            {/* Editing Options */}
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                onClick={() => handleStartEditCategory(cat)}
                                className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/15 text-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                              >
                                <span>تعديل الاسم والفرع</span>
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(cat.id)}
                                className="p-1 px-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/15 text-rose-450 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                              >
                                <Trash2 size={13} />
                                <span>حذف</span>
                              </button>
                            </div>

                            {/* Branch package management sub-panel */}
                            {cat.hasSub && cat.subs && cat.subs.length > 0 && (
                              <div className="mt-4 pt-4 border-t border-white/5 space-y-3 font-sans w-full">
                                <h5 className="text-[10px] text-amber-400 font-black tracking-wide">ادخال باقات أو مبيعات مخصصة للفروع التابعة للقسم:</h5>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {cat.subs.map((subId) => {
                                    const subLabel = customSubcategoryLabels[subId] || SUBCATEGORIES_LABELS[subId] || subId;
                                    const branchProducts = products.filter(p => p.subcategory === subId);
                                    const countSubProds = branchProducts.length;
                                    
                                    return (
                                      <div key={subId} className="p-3 bg-slate-950/40 rounded-xl border border-white/5 text-right flex flex-col justify-between">
                                        <div className="flex items-start justify-between gap-2">
                                          <span className="text-[9px] bg-slate-800 text-slate-300 font-sans px-1.5 py-0.5 rounded">
                                            {countSubProds} باقة
                                          </span>
                                          <span className="text-xs font-bold text-white">🌿 فرع: {subLabel} ({subId})</span>
                                        </div>

                                        {/* Products listed inside this specific branch */}
                                        <div className="my-2 space-y-1">
                                          {branchProducts.map(p => (
                                            <div key={p.id} className="text-[10px] flex items-center justify-between text-slate-400 bg-slate-900/50 p-1.5 rounded border border-white/5 gap-2">
                                              <button
                                                type="button"
                                                onClick={() => handleDeleteProduct(p.id, p.name)}
                                                className="text-rose-500 hover:text-rose-450 p-0.5 rounded transition-all active:scale-90 hover:bg-rose-500/10 shrink-0 cursor-pointer"
                                                title="حذف الباقة فرعياً"
                                              >
                                                <Trash2 size={12} />
                                              </button>
                                              <div className="flex items-center gap-1.5 min-w-0 justify-end w-full">
                                                <span className="font-bold text-amber-500 font-sans shrink-0">{p.price.toLocaleString()} د.ع</span>
                                                <span className="truncate text-right" title={p.name}>{p.name} {p.displayStyle === 'glass' ? '✨' : ''}</span>
                                              </div>
                                            </div>
                                          ))}
                                          {countSubProds === 0 && (
                                            <span className="text-[9px] text-slate-500 block text-center py-1">لا توجد باقات مدخلة لهذا الفرع.</span>
                                          )}
                                        </div>

                                        {/* Quick Add Form button inside branch */}
                                        <button
                                          onClick={() => {
                                            if (addingProductForSub?.catId === cat.id && addingProductForSub?.subId === subId) {
                                              setAddingProductForSub(null);
                                            } else {
                                              setAddingProductForSub({ catId: cat.id, subId });
                                              setSubFormName('');
                                              setSubFormPrice('');
                                              setSubFormDetails('شحن مباشر وسريع بالآيدي الرقمي للاعب');
                                              setSubFormStyle('glass');
                                              setSubFormIcon('🪙');
                                            }
                                          }}
                                          className="mt-2 w-full py-1 bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 border border-amber-500/20 text-amber-400 rounded-lg text-[10px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer"
                                        >
                                          <span>➕ إضافة باقة جديدة لهذا الفرع (اسم وسعر وتفاصيل)</span>
                                        </button>

                                        {/* Dynamic branch form */}
                                        {addingProductForSub?.catId === cat.id && addingProductForSub?.subId === subId && (
                                          <div className="mt-3 p-3 bg-slate-950 rounded-lg border border-amber-500/30 space-y-3.5 text-right animate-fade-in">
                                            <div className="space-y-1">
                                              <label className="text-[9px] text-slate-400 font-bold block">اسم الباقة (مثلاً: 325 شدة او 500 جوهرة يلا لودو) *</label>
                                              <input
                                                type="text"
                                                className="w-full bg-slate-900 border border-white/10 rounded-xl p-1.5 text-xs text-white text-right"
                                                placeholder="اكتب اسم الباقة"
                                                value={subFormName}
                                                onChange={(e) => setSubFormName(e.target.value)}
                                              />
                                            </div>

                                            <div className="space-y-1">
                                              <label className="text-[9px] text-slate-400 font-bold block">السعر بالدينار العراقي (د.ع) *</label>
                                              <input
                                                type="text"
                                                className="w-full bg-slate-900 border border-white/10 rounded-xl p-1.5 text-xs text-white text-left font-mono"
                                                placeholder="الباقة بالسعر الرقمي"
                                                value={subFormPrice}
                                                onChange={(e) => setSubFormPrice(formatNumberWithCommas(e.target.value))}
                                              />
                                            </div>

                                            <div className="space-y-1">
                                              <label className="text-[9px] text-slate-400 font-bold block">تفاصيل الشحن والوقت للزبون *</label>
                                              <textarea
                                                className="w-full bg-slate-900 border border-white/10 rounded-xl p-1.5 text-xs text-white text-right font-medium"
                                                rows={2}
                                                placeholder="شحن فوري بالآيدي رسمي وآمن %100"
                                                value={subFormDetails}
                                                onChange={(e) => setSubFormDetails(e.target.value)}
                                              />
                                            </div>

                                            <div className="grid grid-cols-2 gap-2 text-right">
                                              <div className="space-y-1">
                                                <label className="text-[9px] text-slate-400 font-bold block">شكل العرض 🎨</label>
                                                <select
                                                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-1 text-[10px] text-white"
                                                  value={subFormStyle}
                                                  onChange={(e) => setSubFormStyle(e.target.value as any)}
                                                >
                                                  <option value="glass">💎 بطاقة زجاجية مضيئة</option>
                                                  <option value="standard">📄 كارت وصورة عادية</option>
                                                </select>
                                              </div>

                                              <div className="space-y-1">
                                                <label className="text-[9px] text-slate-400 font-bold block">أيقونة الشحن 🪙</label>
                                                <select
                                                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-1 text-[10px] text-white"
                                                  value={subFormIcon}
                                                  disabled={subFormStyle !== 'glass'}
                                                  onChange={(e) => setSubFormIcon(e.target.value)}
                                                >
                                                  <option value="🪙">🪙 شدات / عملة</option>
                                                  <option value="💎">💎 جواهر يلا لودو</option>
                                                  <option value="⚽">⚽ كوينز PES / FC</option>
                                                  <option value="🧱">🧱 روبكس Roblox</option>
                                                  <option value="🍿">🍿 اشتراك / بلس</option>
                                                  <option value="🔑">🔑 كروت شحن / كود</option>
                                                  <option value="📺">📺 بث / تطبيقات</option>
                                                  <option value="⭐">⭐ نجوم تليغرام</option>
                                                </select>
                                              </div>
                                            </div>

                                            <div className="space-y-1 text-right">
                                              <label className="text-[9px] text-amber-400 font-extrabold block">التبويب الداخلي / فلتر التصفية (اختياري) 🏷️</label>
                                              <input
                                                type="text"
                                                className="w-full bg-slate-900 border border-white/10 rounded-xl p-1.5 text-xs text-white text-right font-bold"
                                                placeholder="مثال: ذهب يلا لودو 🪙 أو جواهر يلا لودو 💎"
                                                value={subFormType}
                                                onChange={(e) => setSubFormType(e.target.value)}
                                              />
                                              <p className="text-[8px] text-slate-400 leading-relaxed pt-0.5">
                                                اكتب الاسم الدقيق للخيار الفرعي حتى تظهر أزرار تصفية علوية للزبون.
                                              </p>
                                            </div>

                                            <div className="flex gap-1.5 justify-end pt-1">
                                              <button
                                                type="button"
                                                onClick={() => setAddingProductForSub(null)}
                                                className="px-2.5 py-1 bg-slate-800 text-slate-400 rounded text-[9px] font-bold"
                                              >
                                                إلغاء
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => handleCreateSubProduct(cat.id, subId)}
                                                className="px-3.5 py-1 bg-amber-500 text-slate-950 font-black rounded text-[9px]"
                                              >
                                                تثبيت الباقة بالفرع ⚡
                                              </button>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>
        )}

{/* TAB 2: BANNERS & ADS */}
        {activeTab === 'banners' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Tv className="text-amber-500 shrink-0" size={20} />
              <h2 className="text-lg font-black text-white">إدارة كروت الإعلانات (سلايدر العروض)</h2>
            </div>

            {/* FEATURED PRODUCT AD SELECTION (المنتج المنفرد كإعلان) */}
            <div className="p-5 bg-gradient-to-br from-[#12183d]/60 via-[#0d1334]/80 to-[#070b21]/90 rounded-2xl border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full font-black animate-pulse">
                  خاص ومميز 🏷️
                </span>
                <h3 className="text-sm font-black text-white text-right">ترويج منتج منفرد كإعلان في الواجهة (تحت السلايدر الرئيسي)</h3>
              </div>
              <p className="text-xs text-slate-350 leading-relaxed text-right font-medium">
                اختر منتجاً واحداً ليظهر في كادر إعلاني ملفت ومميز في الصفحة الرئيسية مباشرة تحت البانرات وسلايدر الإعلانات.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-1.5 text-right w-full sm:order-2">
                  <label className="text-[10px] text-slate-400 font-black uppercase">اختر المنتج المراد ترويجه</label>
                  <select
                    className="w-full bg-[#11193d] text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-bold"
                    value={featuredAdProductId || ''}
                    onChange={async (e) => {
                      const selectedVal = e.target.value || null;
                      const ok = await updateFeaturedAdProductId(selectedVal);
                      if (ok) {
                        showToast('تم تحديث كادر ترويج المنتج المنفرد بنجاح 📱');
                      } else {
                        setErrorAlert('خطأ أثناء حفظ التحديث في السيرفر.');
                      }
                    }}
                  >
                    <option value="">-- لا يوجد منتج معلن عنه حالياً --</option>
                    {products.map((prod) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.name} ({prod.price.toLocaleString()} د.ع)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 sm:order-1">
                  {featuredAdProductId && (
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await updateFeaturedAdProductId(null);
                        if (ok) {
                          showToast('تم إلغاء ترويج المنتج وتحويل الكادر إلى مخفي.');
                        }
                      }}
                      className="px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-slate-950 font-black rounded-xl text-xs transition-all w-full cursor-pointer border border-rose-550/20"
                    >
                      إلغاء الإعلان الحالي
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Layout representation matching his screen requests */}
            <div className="p-4 bg-slate-950/20 rounded-2xl border border-white/5 space-y-4">
              <span className="text-[10px] bg-sky-500/15 text-sky-400 px-3 py-0.5 rounded-full font-bold">
                محاكاة هيكل كروت الصور 📱
              </span>
              <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                يقوم المتجر بترتيب وتوزيع صور الإعلانات على السلايدر الرئيسي بنفس الشكل الموضح أعلاه. يمكنك استبدال الصور والكلام لتنزيل عروضك التسويقية بسهولة.
              </p>
            </div>

            {/* Create New Slide Banner */}
            <form onSubmit={handleCreateBanner} className="p-4 sm:p-5 bg-slate-950/40 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-extrabold text-amber-400 flex items-center justify-end gap-1.5 mb-2">
                <Plus size={16} />
                <span>إدراج كارت إعلاني جديد للسلايدر 🤖</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">عنوان العرض الرئيسي *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: مهرجان شحن ببجي وجواهر الألعاب"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-sans font-bold"
                    value={newBanner.title}
                    onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">زر الانتقال / الاستجابة *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: تصفح العروض الآن 📱"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-bold"
                    value={newBanner.buttonText}
                    onChange={(e) => setNewBanner({ ...newBanner, buttonText: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1.5 text-right md:col-span-2">
                  <label className="text-[10px] text-slate-400 font-black uppercase">صورة البانر الإعلاني العريض *</label>
                  
                  <div className="bg-[#11193d]/50 p-4 border border-white/8 rounded-2xl space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => document.getElementById('upload-banner-file')?.click()}
                          className="w-full sm:w-auto px-4 py-2.5 bg-amber-500/15 text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-slate-950 font-black rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                        >
                          <Upload size={14} />
                          <span>اختيار صورة من الاستوديو 📸</span>
                        </button>
                        <input
                          id="upload-banner-file"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileChange(e, (base64) => setNewBanner({ ...newBanner, image: base64 }))}
                        />
                      </div>
                      
                      <div className="text-[10px] text-amber-500/90 font-bold self-start sm:self-center text-right leading-relaxed">
                        <span>💡 المقاس المطلـوب: مستطيل عريض مفرود (بنسبة 1200 × 500 أو 16:9) ووزن أقل من 800 كيلوبايت.</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2.5 border-t border-white/5">
                      <div className="flex-1 space-y-1">
                        <span className="text-[9px] text-slate-400 block font-bold">مسار صورة البانر (أو رابط خارجي مباشر):</span>
                        <input
                          type="text"
                          required
                          placeholder="سيتم ملء هذا الحقل تلقائياً عند رفع صورة البانر من الاستوديو"
                          className="w-full bg-[#0a102e]/80 text-white rounded-xl border border-white/10 px-3.5 py-2 text-xs outline-none focus:border-amber-400 transition-colors text-left font-mono font-medium"
                          value={newBanner.image}
                          onChange={(e) => setNewBanner({ ...newBanner, image: e.target.value })}
                        />
                      </div>
                      
                      {newBanner.image && (
                        <div className="relative w-16 h-10 rounded-xl overflow-hidden border border-white/10 bg-slate-950/40 shrink-0 self-end">
                          <img src={newBanner.image} loading="lazy" decoding="async" className="w-full h-full object-cover" alt="المعاينة" referrerPolicy="no-referrer" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-right self-end pb-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">رابط تصفية الفئة (Category) *</label>
                  <select
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-4 text-xs outline-none focus:border-amber-450 transition-colors text-right font-bold cursor-pointer"
                    value={newBanner.categoryLink}
                    onChange={(e) => setNewBanner({ ...newBanner, categoryLink: e.target.value })}
                  >
                    {categoriesOrder.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label} 📁</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 text-right self-end pb-1">
                  <label className="text-[10px] text-slate-400 font-black uppercase">موقع وظهور الإعلان *</label>
                  <select
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-4 text-xs outline-none focus:border-amber-450 transition-colors text-right font-bold cursor-pointer"
                    value={newBanner.isMiniCard ? 'true' : 'false'}
                    onChange={(e) => setNewBanner({ ...newBanner, isMiniCard: e.target.value === 'true' })}
                  >
                    <option value="false">سلايدر متحرك (أعلى الصفحة) 📺</option>
                    <option value="true">كارت ثابت (أسفل الصفحة) 🖼️</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 text-right">
                <label className="text-[10px] text-slate-400 font-black uppercase">تفاصيل الوصف والسطر الدعائي للإعلان *</label>
                <textarea
                  required
                  placeholder="مثال: أقوى التخفيضات الأسبوعية الحصرية بدولة العراق مع ضمان تشغيل وآي دي آمن..."
                  rows={2}
                  className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-semibold"
                  value={newBanner.description}
                  onChange={(e) => setNewBanner({ ...newBanner, description: e.target.value })}
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-xl cursor-pointer shadow-lg active:scale-95 transition-all flex items-center gap-1.5"
                >
                  <Plus size={16} />
                  <span>تثبيت ونشر البانر على الواجهة 📢</span>
                </button>
              </div>
            </form>

            {/* List of Currents Slide Banners */}
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold text-white text-right">الإعلانات والبنرات المشغلة حالياً على السلايدر الرئيسي</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(() => {
                  const sliders = adBanners.filter(b => b.isMiniCard !== true);
                  const minis = adBanners.filter(b => b.isMiniCard === true);
                  const sortedBanners = [...sliders, ...minis];

                  return sortedBanners.map((ad) => {
                    const isEditingThis = editBannerId === ad.id;
                    const isMini = ad.isMiniCard === true;
                    
                    let numberLabel = "";
                    let badgeColor = "bg-amber-500 text-slate-950";
                    if (!isMini) {
                      const sliderIdx = sliders.findIndex(x => x.id === ad.id);
                      numberLabel = `الكارت رقم (1) - السلايدر الرئيسي [شاشة ${sliderIdx + 1}] 📺`;
                      badgeColor = "bg-cyan-500 text-slate-950";
                    } else {
                      const miniIdx = minis.findIndex(x => x.id === ad.id);
                      const cardNumber = miniIdx !== -1 ? miniIdx + 2 : 2;
                      numberLabel = `الكارت رقم (${cardNumber}) - ثابت بالأسفل 🖼️`;
                      badgeColor = "bg-amber-500 text-slate-950";
                    }

                    return (
                      <div key={ad.id} className="bg-slate-950/45 rounded-2xl border border-white/8 overflow-hidden flex flex-col justify-between relative">
                        <div className={`absolute top-2 left-2 z-10 px-2.5 py-1 ${badgeColor} font-black rounded-xl shadow-lg text-[10px] flex items-center gap-1`}>
                          <span>{numberLabel}</span>
                        </div>
                        <div className="relative h-32 bg-slate-900">
                          <img
                            src={isEditingThis ? editBannerFields.image : ad.image}
                            alt={ad.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover filter brightness-[0.7] shrink-0"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent p-3 flex flex-col justify-end text-right">
                            {isEditingThis ? (
                              <input
                                type="text"
                                className="bg-[#0b102e] border border-amber-500/50 rounded-lg text-white font-bold p-1 text-xs text-right font-sans"
                                value={editBannerFields.title || ''}
                                onChange={(e) => setEditBannerFields({ ...editBannerFields, title: e.target.value })}
                              />
                            ) : (
                              <h4 className="font-extrabold text-white text-sm truncate">
                                <span className="text-amber-400 font-black ml-1.5 font-mono">
                                  {!isMini ? '[رقم 1]' : `[رقم ${minis.findIndex(x => x.id === ad.id) + 2}]`}
                                </span>
                                {ad.title}
                              </h4>
                            )}
                            <p className="text-[9px] text-amber-500 font-mono mt-0.5">{ad.id}</p>
                          </div>
                        </div>

                      <div className="p-4 space-y-3 text-right">
                        {isEditingThis ? (
                           <div className="space-y-2">
                            <label className="text-[9px] text-slate-400 font-black uppercase">الوصف والكلام</label>
                            <textarea
                              rows={2}
                              className="w-full bg-[#0b102e] border border-slate-700 rounded-lg text-white font-medium p-1 text-xs text-right"
                              value={editBannerFields.description || ''}
                              onChange={(e) => setEditBannerFields({ ...editBannerFields, description: e.target.value })}
                            />

                            <label className="text-[9px] text-slate-400 font-black uppercase block mt-1.5">موقع وظهور الإعلان *</label>
                            <select
                              className="w-full bg-[#0b102e] border border-slate-700 rounded-lg text-white font-bold p-1 text-xs text-right cursor-pointer"
                              value={editBannerFields.isMiniCard ? 'true' : 'false'}
                              onChange={(e) => setEditBannerFields({ ...editBannerFields, isMiniCard: e.target.value === 'true' })}
                            >
                              <option value="false">سلايدر متحرك (أعلى الصفحة) 📺</option>
                              <option value="true">كارت ثابت (أسفل الصفحة) 🖼️</option>
                            </select>

                            <label className="text-[9px] text-slate-400 font-black uppercase">صورة الإعلان (رابط أو رفع من الاستوديو)</label>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                type="button"
                                onClick={() => document.getElementById(`upload-edit-banner-${ad.id}`)?.click()}
                                className="px-2 py-1.5 bg-amber-500/15 text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-slate-950 font-black rounded-lg text-[9px] transition-all flex items-center justify-center gap-1 cursor-pointer"
                                title="رفع من استوديو الموبايل"
                              >
                                <Upload size={11} />
                                <span>الاستوديو 📸</span>
                              </button>
                              <input
                                id={`upload-edit-banner-${ad.id}`}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleFileChange(e, (base64) => setEditBannerFields({ ...editBannerFields, image: base64 }))}
                              />
                              <input
                                type="text"
                                placeholder="أو اكتب رابط خارجي مباشر"
                                className="flex-1 bg-[#0b102e] border border-slate-700 rounded-lg text-white font-bold p-1 text-[10px] text-left font-mono"
                                value={editBannerFields.image || ''}
                                onChange={(e) => setEditBannerFields({ ...editBannerFields, image: e.target.value })}
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-350 line-clamp-2 leading-relaxed">{ad.description}</p>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                          <span className="text-[9px] font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-md">
                            رابط فئة: {ad.categoryLink}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {isEditingThis ? (
                              <>
                                <button
                                  onClick={() => handleSaveBannerEdit(ad.id)}
                                  className="p-1 px-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-[10px] font-black rounded-lg transition-colors cursor-pointer"
                                >
                                  حفظ التغييرات 💾
                                </button>
                                <button
                                  onClick={() => setEditBannerId(null)}
                                  className="p-1 px-2 bg-slate-800 hover:bg-slate-700 text-white text-[10px] rounded-lg transition-colors cursor-pointer"
                                >
                                  إلغاء
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => {
                                    setEditBannerId(ad.id);
                                    setEditBannerFields(ad);
                                  }}
                                  className="p-1 px-2.5 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 text-[10px] font-black rounded-lg transition-colors cursor-pointer"
                                >
                                  تعديل الكارت ✏️
                                </button>
                                <button
                                  onClick={() => handleDeleteBanner(ad.id)}
                                  className="p-1 text-rose-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                                  title="حذف هذا الكارت الإعلاني"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })})()}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: BROADCAST NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Bell className="text-amber-500 shrink-0" size={20} />
              <h2 className="text-lg font-black text-white">بث إشعارات وتنبيهات فورية لجميع الزبائن</h2>
            </div>

            {/* Broadcast Form */}
            <form onSubmit={handleSendNotification} className="p-4 sm:p-5 bg-slate-950/40 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-extrabold text-amber-400 flex items-center justify-end gap-1.5 mb-2">
                <MegaphoneIcon size={16} />
                <span>إرسال إشعار فوري وتنبيه بخصم أو كوبون 📢📱</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">عنوان التنبيه الرئيسي *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: عرض ناري على شحن بطاقات تيك توك 🔥"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-bold"
                    value={newNotif.title}
                    onChange={(e) => setNewNotif({ ...newNotif, title: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">نص الشعار والملصق (Badge Text)</label>
                  <input
                    type="text"
                    placeholder="مثال: خصم ناري %35"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-semibold"
                    value={newNotif.badge}
                    onChange={(e) => setNewNotif({ ...newNotif, badge: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">نوع الأيقونة التعبيرية *</label>
                  <select
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-455 transition-colors text-right font-bold cursor-pointer"
                    value={newNotif.iconType}
                    onChange={(e) => setNewNotif({ ...newNotif, iconType: e.target.value as any })}
                  >
                    <option value="discount">لهب التخفيض 🔥 (Discount)</option>
                    <option value="gift">كارت الهدايا 🪙 (Gift)</option>
                    <option value="new">نجوم التألق ✨ (New Sparkles)</option>
                  </select>
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">رابط المنتج المستهدف (اختياري)</label>
                  <select
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-bold cursor-pointer font-sans"
                    value={newNotif.productId}
                    onChange={(e) => setNewNotif({ ...newNotif, productId: e.target.value })}
                  >
                    <option value="">لا يوجد منتج محدد</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-black uppercase">كوبون خصم منسق (اختياري)</label>
                  <input
                    type="text"
                    placeholder="مثال: NEWPHONE_COOP"
                    className="w-full bg-[#11193d]/80 text-yellow-400 rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-center font-mono font-black uppercase"
                    value={newNotif.code}
                    onChange={(e) => setNewNotif({ ...newNotif, code: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-right">
                <label className="text-[10px] text-slate-400 font-black uppercase">التفاصيل الكاملة للإشعار المعروض *</label>
                <textarea
                  required
                  placeholder="الوصف والرسالة التي يقرأها الزبائن عند النقر على تفاصيل الإشعار..."
                  rows={2}
                  className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-400 transition-colors text-right font-medium"
                  value={newNotif.desc}
                  onChange={(e) => setNewNotif({ ...newNotif, desc: e.target.value })}
                />
              </div>

              {oneSignalResult && (
                <div
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 animate-fade-in ${
                    oneSignalResult.type === 'success'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {oneSignalResult.type === 'success' ? (
                      <Check size={16} className="text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle size={16} className="text-rose-400 shrink-0" />
                    )}
                    <span>{oneSignalResult.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOneSignalResult(null)}
                    className="p-1 hover:bg-white/10 rounded-lg shrink-0 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={isSendingOneSignal}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 text-xs font-black rounded-xl cursor-pointer shadow-lg active:scale-95 transition-all flex items-center gap-1.5"
                >
                  {isSendingOneSignal ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>جاري إرسال الإشعار...</span>
                    </>
                  ) : (
                    <>
                      <Bell size={16} />
                      <span>إرسال الإشعار 🔔🚀</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Current Broadcast History */}
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold text-white text-right">الإشعارات النشطة بمركز الرسائل</h3>
              
              <div className="divide-y divide-white/5 border border-white/10 rounded-2xl bg-black/15 overflow-hidden">
                {notifications.map((notif) => (
                  <div key={notif.id} className="p-4 hover:bg-white/5 transition-colors flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 text-right">
                      <div className="p-2 ml-1.5 rounded-lg bg-white/5 text-amber-500 mt-0.5 shrink-0">
                        {notif.iconType === 'discount' && <Flame size={16} className="text-rose-500" />}
                        {notif.iconType === 'gift' && <Tag size={16} className="text-yellow-500" />}
                        {notif.iconType === 'new' && <Sparkles size={16} className="text-teal-400" />}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white text-xs sm:text-[13px]">{notif.title}</h4>
                        <p className="text-[11px] text-slate-400 max-w-xl font-medium mt-1 leading-relaxed">{notif.desc}</p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium tabular-nums">
                            <Clock size={11} className="text-slate-400/80 shrink-0" />
                            <span>{formatNotificationTime(notif)}</span>
                          </span>
                          {notif.code && (
                            <span className="text-[9px] bg-slate-950/80 px-2 py-0.5 rounded text-amber-400 font-mono font-black uppercase">
                              كوبون: {notif.code}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteNotif(notif.id)}
                      className="p-1 px-2.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg text-[10px] font-bold transition-all shrink-0 cursor-pointer border border-rose-500/10"
                    >
                      حذف الإشعار 🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB: CONTACT US DEDICATED MANAGEMENT */}
        {activeTab === 'contact' && (
          <div className="space-y-6 text-right font-sans animate-fade-in" dir="rtl">
            {/* Top Toolbar */}
            <div className="p-5 rounded-3xl bg-gradient-to-l from-teal-950/60 via-[#18030f]/90 to-[#0e0208]/90 border border-teal-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/40 flex items-center justify-center shrink-0 shadow-lg shadow-teal-950/50">
                  <Phone size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-white">إدارة وتعديل قسم تواصل معنا 📞</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-teal-500/20 text-teal-300 border border-teal-500/30 font-black">
                      الروابط والبرامج
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    تحكم بجميع الروابط، الحسابات، معرفات البرامج، أرقام الدعم، وساعات العمل التي تظهر لزبائنك في صفحة تواصل معنا.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
                >
                  <Eye size={15} className="text-teal-400" />
                  <span>معاينة صفحة التواصل 👁️</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateContactUs()}
                  className="px-5 py-2.5 bg-gradient-to-l from-teal-500 via-emerald-500 to-teal-600 hover:from-teal-400 hover:to-emerald-400 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-teal-950/60 transition-all cursor-pointer active:scale-95"
                >
                  <Check size={16} className="stroke-[3]" />
                  <span>حفظ التعديلات سحابياً 💾</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleUpdateContactUs} className="space-y-6">
              
              {/* SECTION 1: Page Header & Greeting Info */}
              <div className="p-5 sm:p-6 rounded-3xl bg-[#1a040f]/80 border border-rose-900/30 shadow-xl space-y-4">
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-amber-400" />
                    <h4 className="text-sm font-black text-white">ترويسة ورسالة صفحة تواصل معنا</h4>
                  </div>
                  <span className="text-[10px] text-slate-400">تظهر في أعلى صفحة الاتصال للزبائن</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">عنوان الصفحة الرئيسي</label>
                    <input
                      type="text"
                      value={contactTitle}
                      onChange={(e) => setContactTitle(e.target.value)}
                      placeholder="تواصل معنا - صفحات نيو فون الرسمية 📞"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-extrabold focus:outline-none focus:border-teal-500/60 transition-colors"
                    />
                    <span className="text-[10px] text-slate-500 block">العنوان العريض الذي يظهر أعلى الصفحة.</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">الرسالة الترحيبية والوصف</label>
                    <textarea
                      value={contactDesc}
                      onChange={(e) => setContactDesc(e.target.value)}
                      rows={3}
                      placeholder="يسعدنا دائماً تواصلكم معنا! نوظف في نيو فون فريقاً احترافياً متكاملاً..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white leading-relaxed resize-none focus:outline-none focus:border-teal-500/60 transition-colors"
                    />
                    <span className="text-[10px] text-slate-500 block">نص تعريفي بمصداقية وسرعة استجابة فريق خدمة العملاء.</span>
                  </div>
                </div>
              </div>

              {/* SECTION 2: The 4 Contact Apps & Programs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pr-1">
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    <Send size={16} className="text-teal-400" />
                    <span>تعديل برامج وقنوات التواصل (الروابط والبرامج الأربعة) 📱</span>
                  </h4>
                  <span className="text-[10px] text-slate-400">يمكنك تعديل الرابط، المعرف، الوصف وزر الإجراء لكل تطبيق</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* APP 1: Telegram */}
                  <div className="rounded-3xl bg-gradient-to-br from-sky-950/40 via-[#130718]/70 to-black/60 border border-sky-500/30 p-5 space-y-4 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-sky-500/20 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-sky-500 text-slate-950 flex items-center justify-center font-black shadow-md">
                          <Send size={18} />
                        </div>
                        <div>
                          <h5 className="text-xs sm:text-sm font-black text-white">برنامج تليجرام (Telegram 📢)</h5>
                          <span className="text-[10px] text-sky-400 font-mono">القناة الرسمية وتوزيع الهدايا</span>
                        </div>
                      </div>
                      {telegramLink && (
                        <a
                          href={telegramLink}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500 hover:text-slate-950 transition-all text-[10px] font-bold flex items-center gap-1"
                          title="تجربة الرابط في نافذة جديدة"
                        >
                          <ExternalLink size={12} />
                          <span>فحص الرابط</span>
                        </a>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">رابط قناة التليجرام (URL)</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={telegramLink}
                          onChange={(e) => setTelegramLink(e.target.value)}
                          placeholder="https://t.me/newphone_iq"
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-sky-400 transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">معرف القناة الظاهر (Tag)</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={telegramTag}
                            onChange={(e) => setTelegramTag(e.target.value)}
                            placeholder="@newphone_iq"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono focus:border-sky-400 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">نص زر الاشتراك</label>
                          <input
                            type="text"
                            value={telegramActionText}
                            onChange={(e) => setTelegramActionText(e.target.value)}
                            placeholder="اشترك بالقناة الرسمية"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-400 transition-colors font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">الوصف المختصر للقناة</label>
                        <textarea
                          rows={2}
                          value={telegramDesc}
                          onChange={(e) => setTelegramDesc(e.target.value)}
                          placeholder="قناتنا الرسمية لنشر العروض الحصرية، الخصومات الكبرى، شدات وتوزيع الهدايا اليومية."
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-sky-400 transition-colors resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>

                  {/* APP 2: WhatsApp */}
                  <div className="rounded-3xl bg-gradient-to-br from-emerald-950/40 via-[#130718]/70 to-black/60 border border-emerald-500/30 p-5 space-y-4 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black shadow-md">
                          <MessageCircle size={18} />
                        </div>
                        <div>
                          <h5 className="text-xs sm:text-sm font-black text-white">برنامج واتساب (WhatsApp 💬)</h5>
                          <span className="text-[10px] text-emerald-400 font-mono">محادثة فورية وخدمة عملاء</span>
                        </div>
                      </div>
                      {whatsappLink && (
                        <a
                          href={whatsappLink}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-all text-[10px] font-bold flex items-center gap-1"
                          title="تجربة فتح محادثة الواتساب"
                        >
                          <ExternalLink size={12} />
                          <span>فحص الرابط</span>
                        </a>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">رابط الواتساب المباشر (wa.me)</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={whatsappLink}
                          onChange={(e) => setWhatsappLink(e.target.value)}
                          placeholder="https://wa.me/9647700000000"
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-emerald-400 transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">رقم الهاتف الظاهر (Tag)</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={whatsappTag}
                            onChange={(e) => setWhatsappTag(e.target.value)}
                            placeholder="+964 770 000 0000"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono focus:border-emerald-400 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">نص زر المراسلة</label>
                          <input
                            type="text"
                            value={whatsappActionText}
                            onChange={(e) => setWhatsappActionText(e.target.value)}
                            placeholder="تحدث معنا على الواتساب"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 transition-colors font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">الوصف المختصر للدعم</label>
                        <textarea
                          rows={2}
                          value={whatsappDesc}
                          onChange={(e) => setWhatsappDesc(e.target.value)}
                          placeholder="فريق خدمة عملاء متكامل متصل على مدار الساعة للرد على استفساراتكم وحل مشاكل التسليم."
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-emerald-400 transition-colors resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>

                  {/* APP 3: Instagram */}
                  <div className="rounded-3xl bg-gradient-to-br from-pink-950/40 via-[#130718]/70 to-black/60 border border-pink-500/30 p-5 space-y-4 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-pink-500/20 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-pink-500 text-slate-950 flex items-center justify-center font-black shadow-md">
                          <Instagram size={18} />
                        </div>
                        <div>
                          <h5 className="text-xs sm:text-sm font-black text-white">برنامج إنستغرام (Instagram 📸)</h5>
                          <span className="text-[10px] text-pink-400 font-mono">الحساب الرسمي للمتجر</span>
                        </div>
                      </div>
                      {instagramLink && (
                        <a
                          href={instagramLink}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-pink-500/20 text-pink-300 hover:bg-pink-500 hover:text-slate-950 transition-all text-[10px] font-bold flex items-center gap-1"
                          title="تجربة فتح حساب الإنستغرام"
                        >
                          <ExternalLink size={12} />
                          <span>فحص الرابط</span>
                        </a>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">رابط الحساب (Instagram URL)</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={instagramLink}
                          onChange={(e) => setInstagramLink(e.target.value)}
                          placeholder="https://instagram.com/newphone_iq"
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-pink-400 transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">يوزر الحساب المعروض (Tag)</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={instagramTag}
                            onChange={(e) => setInstagramTag(e.target.value)}
                            placeholder="@newphone_iq"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-pink-300 font-mono focus:border-pink-400 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">نص زر المتابعة</label>
                          <input
                            type="text"
                            value={instagramActionText}
                            onChange={(e) => setInstagramActionText(e.target.value)}
                            placeholder="تابعنا على إنستغرام"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-pink-400 transition-colors font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">الوصف المختصر للحساب</label>
                        <textarea
                          rows={2}
                          value={instagramDesc}
                          onChange={(e) => setInstagramDesc(e.target.value)}
                          placeholder="تغطيات حية، قصص الفائزين، منشورات المسابقات الأسبوعية، وفيديوهات شرح التحديثات."
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-pink-400 transition-colors resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>

                  {/* APP 4: Direct Phone Support */}
                  <div className="rounded-3xl bg-gradient-to-br from-amber-950/40 via-[#130718]/70 to-black/60 border border-amber-500/30 p-5 space-y-4 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-md">
                          <Phone size={18} />
                        </div>
                        <div>
                          <h5 className="text-xs sm:text-sm font-black text-white">الاتصال الهاتفي والمبيعات (Phone 📞)</h5>
                          <span className="text-[10px] text-amber-400 font-mono">اتصال مباشر وسريع</span>
                        </div>
                      </div>
                      {phoneLink && (
                        <a
                          href={phoneLink.startsWith('tel:') ? phoneLink : `tel:${phoneLink}`}
                          className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition-all text-[10px] font-bold flex items-center gap-1"
                          title="تجربة الاتصال الهاتفي"
                        >
                          <Phone size={12} />
                          <span>فحص الرقم</span>
                        </a>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">رقم الهاتف للاتصال (tel: or Phone)</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={phoneLink}
                          onChange={(e) => setPhoneLink(e.target.value)}
                          placeholder="+964 770 000 0000"
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-amber-400 transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">الرقم الظاهر للزبائن (Tag)</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={phoneTag}
                            onChange={(e) => setPhoneTag(e.target.value)}
                            placeholder="+964 770 000 0000"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono focus:border-amber-400 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-300 block mb-1">نص زر الاتصال</label>
                          <input
                            type="text"
                            value={phoneActionText}
                            onChange={(e) => setPhoneActionText(e.target.value)}
                            placeholder="اتصال مباشر فوري"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 transition-colors font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">الوصف المختصر للمبيعات</label>
                        <textarea
                          rows={2}
                          value={phoneDesc}
                          onChange={(e) => setPhoneDesc(e.target.value)}
                          placeholder="تواصل مباشر مع وكلاء مبيعات نيو فون المسجلين للاستفسار عن صفقات التجزئة والجملة."
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-amber-400 transition-colors resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2.5: Custom Extra Contact Programs & Channels */}
              <div className="p-5 sm:p-6 rounded-3xl bg-[#130718]/80 border border-purple-500/30 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-purple-500/20 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Globe size={18} className="text-purple-400" />
                      <h4 className="text-sm font-black text-white">برامج وقنوات تواصل إضافية مخصصة 🌐</h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-300 font-bold">
                        {customContactChannels.length} برامج مضافة
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      أضف أي برامج أو منصات تواصل أخرى (مثل: فيسبوك، تيك توك، ديسكورد، يوتيوب، سناب شات، بوت الدعم الفني، إلخ).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddChannelForm(!showAddChannelForm)}
                    className="px-4 py-2 bg-gradient-to-l from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shrink-0"
                  >
                    <Plus size={15} />
                    <span>{showAddChannelForm ? 'إغلاق النموذج' : 'إضافة برنامج جديد ➕'}</span>
                  </button>
                </div>

                {/* Add Custom Program Form */}
                {showAddChannelForm && (
                  <div className="p-4 rounded-2xl bg-black/60 border border-purple-500/30 space-y-4 animate-fade-in">
                    <h5 className="text-xs font-black text-purple-300 flex items-center gap-1.5">
                      <Sparkles size={14} />
                      <span>بيانات البرنامج أو المنصة الجديدة</span>
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">اسم البرنامج / المنصة *</label>
                        <input
                          type="text"
                          value={newChannelName}
                          onChange={(e) => setNewChannelName(e.target.value)}
                          placeholder="مثال: حساب تيك توك الرسمي 🎵"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">الرابط المباشر (URL) *</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={newChannelLink}
                          onChange={(e) => setNewChannelLink(e.target.value)}
                          placeholder="https://tiktok.com/@newphone"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-purple-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">المعرف الظاهر (Tag / Username)</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={newChannelTag}
                          onChange={(e) => setNewChannelTag(e.target.value)}
                          placeholder="@newphone_official"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono focus:border-purple-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">نص زر الزيارة / الإجراء</label>
                        <input
                          type="text"
                          value={newChannelActionText}
                          onChange={(e) => setNewChannelActionText(e.target.value)}
                          placeholder="تابعنا على تيك توك"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">الأيقونة</label>
                        <select
                          value={newChannelIcon}
                          onChange={(e) => setNewChannelIcon(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-400 outline-none"
                        >
                          <option value="Globe">شامل / موقع (Globe 🌐)</option>
                          <option value="Youtube">يوتيوب (YouTube 🎬)</option>
                          <option value="Send">تليجرام / رسالة (Send ✈️)</option>
                          <option value="MessageCircle">محادثة (Chat 💬)</option>
                          <option value="Instagram">إنستغرام (Instagram 📸)</option>
                          <option value="Phone">هاتف (Phone 📞)</option>
                          <option value="Share2">مشاركة (Share 🔗)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">لون التدرج (Gradient Color)</label>
                        <select
                          value={newChannelColor}
                          onChange={(e) => setNewChannelColor(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-400 outline-none"
                        >
                          <option value="from-purple-500 to-indigo-600">بنفسجي نيلي (Purple/Indigo)</option>
                          <option value="from-rose-500 to-pink-600">وردي ناري (Rose/Pink)</option>
                          <option value="from-sky-500 to-blue-600">أزرق سماوي (Sky/Blue)</option>
                          <option value="from-emerald-500 to-teal-600">زمردي أخضر (Emerald/Teal)</option>
                          <option value="from-amber-500 to-orange-600">ذهبي برتقالي (Amber/Orange)</option>
                          <option value="from-red-600 to-rose-700">أحمر يوتيوب (Red/Rose)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">الوصف المختصر للمنصة</label>
                      <textarea
                        rows={2}
                        value={newChannelDesc}
                        onChange={(e) => setNewChannelDesc(e.target.value)}
                        placeholder="فيديوهات وبثوث حية للمسابقات والعروض الحصرية..."
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:border-purple-400 outline-none resize-none leading-relaxed"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleAddCustomChannel}
                        className="px-5 py-2 bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <Check size={14} />
                        <span>إضافة البرنامج الآن</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddChannelForm(false)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}

                {/* List of Custom Programs */}
                {customContactChannels.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-black/20 border border-dashed border-white/10 text-center text-xs text-slate-400">
                    لا توجد برامج إضافية مخصصة حتى الآن. يمكنك إضافة حسابات تيك توك، فيسبوك، يوتيوب، أو ديسكورد عبر الزر أعلاه.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {customContactChannels.map((chan) => (
                      <div
                        key={chan.id}
                        className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          chan.enabled === false
                            ? 'bg-black/20 border-white/5 opacity-50'
                            : 'bg-black/40 border-purple-500/20 hover:border-purple-500/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${chan.color || 'from-purple-500 to-indigo-600'} text-slate-950 flex items-center justify-center font-black shrink-0`}>
                            {chan.icon === 'Youtube' ? <Youtube size={16} /> :
                             chan.icon === 'Send' ? <Send size={16} /> :
                             chan.icon === 'MessageCircle' ? <MessageCircle size={16} /> :
                             chan.icon === 'Instagram' ? <Instagram size={16} /> :
                             chan.icon === 'Phone' ? <Phone size={16} /> :
                             <Globe size={16} />}
                          </div>
                          <div className="overflow-hidden">
                            <h5 className="text-xs font-black text-white truncate">{chan.name}</h5>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] font-mono text-purple-300 truncate">{chan.tag}</span>
                              <span className="text-[10px] text-slate-500 truncate max-w-[120px] font-mono" dir="ltr">{chan.link}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {chan.link && (
                            <a
                              href={chan.link}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                              title="فحص الرابط"
                            >
                              <ExternalLink size={13} />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleCustomChannel(chan.id)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                            title={chan.enabled === false ? 'تفعيل العرض للزبائن' : 'تعطيل العرض مؤقتاً'}
                          >
                            {chan.enabled === false ? <ToggleLeft size={16} className="text-slate-500" /> : <ToggleRight size={16} className="text-emerald-400" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomChannel(chan.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                            title="حذف هذا البرنامج"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION 3: Office, Working Hours, Support Email & Security Notice */}
              <div className="p-5 sm:p-6 rounded-3xl bg-[#1a040f]/80 border border-rose-900/30 shadow-xl space-y-4">
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-teal-400" />
                    <h4 className="text-sm font-black text-white">معلومات المقر والموقع الجغرافي وساعات العمل 🗺️</h4>
                  </div>
                  <span className="text-[10px] text-slate-400">تظهر في بطاقات الثقة والضمان الرسمية</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <MapPin size={14} className="text-amber-400" />
                      <span>المقر والموقع الجغرافي</span>
                    </label>
                    <input
                      type="text"
                      value={footerAddress}
                      onChange={(e) => setFooterAddress(e.target.value)}
                      placeholder="العراق - بغداد / شارع فلسطين - الفرع المقابل لشركة الاتصالات"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-bold focus:border-teal-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Mail size={14} className="text-amber-400" />
                      <span>البريد الإلكتروني المباشر للدعم</span>
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={footerEmail}
                      onChange={(e) => setFooterEmail(e.target.value)}
                      placeholder="support@newphone.com"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-mono focus:border-teal-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Clock size={14} className="text-amber-400" />
                      <span>أوقات وساعات العمل والرد للدعم الفني</span>
                    </label>
                    <textarea
                      rows={3}
                      value={workHoursDesc}
                      onChange={(e) => setWorkHoursDesc(e.target.value)}
                      placeholder="الرد التلقائي للشحن: يعمل 24 ساعة / 7 أيام.&#10;فحص المعطيات والدعم الفني: من 9:00 صباحاً إلى 2:00 بعد منتصف الليل."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white resize-none leading-relaxed focus:border-teal-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <ShieldAlert size={14} className="text-rose-400" />
                      <span>الملاحظة والتنبيه الأمني للزبائن</span>
                    </label>
                    <textarea
                      rows={3}
                      value={securityNotice}
                      onChange={(e) => setSecurityNotice(e.target.value)}
                      placeholder="ملاحظة أمنية: لا تقدم معلومات حساباتك الشخصية أو كلمات المرور لأي شخص يدعي أنه ممثل لمتجرنا."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-amber-200 resize-none leading-relaxed focus:border-teal-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: Live Preview Widget */}
              <div className="p-5 rounded-3xl bg-black/40 border border-teal-500/20 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Eye size={16} className="text-teal-400" />
                    <h4 className="text-sm font-black text-white">معاينة حية لشكل بطاقات البرامج للزبائن (Live Preview) 👁️</h4>
                  </div>
                  <span className="text-[10px] text-teal-400 font-bold">تحديث فوري تلقائي</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Telegram preview */}
                  <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/20 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-sky-500 text-slate-950 flex items-center justify-center font-black">
                        <Send size={14} />
                      </div>
                      <span className="text-xs font-black text-white truncate">تليجرام 📢</span>
                    </div>
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded block truncate">
                      {telegramTag || '@newphone_iq'}
                    </span>
                    <p className="text-[10px] text-slate-400 line-clamp-2">
                      {telegramDesc || 'قناتنا الرسمية لنشر العروض'}
                    </p>
                    <div className="py-1 px-2 rounded-lg bg-sky-500 text-slate-950 text-[10px] font-black text-center truncate">
                      {telegramActionText || 'اشترك بالقناة'}
                    </div>
                  </div>

                  {/* WhatsApp preview */}
                  <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center font-black">
                        <MessageCircle size={14} />
                      </div>
                      <span className="text-xs font-black text-white truncate">واتساب 💬</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded block truncate">
                      {whatsappTag || '+964 770 000 0000'}
                    </span>
                    <p className="text-[10px] text-slate-400 line-clamp-2">
                      {whatsappDesc || 'فريق خدمة عملاء متكامل'}
                    </p>
                    <div className="py-1 px-2 rounded-lg bg-emerald-500 text-slate-950 text-[10px] font-black text-center truncate">
                      {whatsappActionText || 'تحدث معنا على الواتساب'}
                    </div>
                  </div>

                  {/* Instagram preview */}
                  <div className="p-3.5 rounded-2xl bg-pink-950/30 border border-pink-500/20 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-pink-500 text-slate-950 flex items-center justify-center font-black">
                        <Instagram size={14} />
                      </div>
                      <span className="text-xs font-black text-white truncate">إنستغرام 📸</span>
                    </div>
                    <span className="text-[10px] font-mono text-pink-400 bg-pink-500/10 px-1.5 py-0.5 rounded block truncate">
                      {instagramTag || '@newphone_iq'}
                    </span>
                    <p className="text-[10px] text-slate-400 line-clamp-2">
                      {instagramDesc || 'تغطيات حية وقصص الفائزين'}
                    </p>
                    <div className="py-1 px-2 rounded-lg bg-pink-500 text-slate-950 text-[10px] font-black text-center truncate">
                      {instagramActionText || 'تابعنا على إنستغرام'}
                    </div>
                  </div>

                  {/* Phone preview */}
                  <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/20 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-black">
                        <Phone size={14} />
                      </div>
                      <span className="text-xs font-black text-white truncate">اتصال مباشر 📞</span>
                    </div>
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded block truncate">
                      {phoneTag || '+964 770 000 0000'}
                    </span>
                    <p className="text-[10px] text-slate-400 line-clamp-2">
                      {phoneDesc || 'تواصل مباشر مع مبيعات نيو فون'}
                    </p>
                    <div className="py-1 px-2 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-black text-center truncate">
                      {phoneActionText || 'اتصال مباشر فوري'}
                    </div>
                  </div>

                  {/* Custom channels live preview */}
                  {customContactChannels.filter(c => c.enabled !== false).map((chan) => (
                    <div key={chan.id} className="p-3.5 rounded-2xl bg-black/40 border border-purple-500/20 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg bg-gradient-to-tr ${chan.color || 'from-purple-500 to-indigo-600'} text-slate-950 flex items-center justify-center font-black`}>
                          {chan.icon === 'Youtube' ? <Youtube size={14} /> :
                           chan.icon === 'Send' ? <Send size={14} /> :
                           chan.icon === 'MessageCircle' ? <MessageCircle size={14} /> :
                           chan.icon === 'Instagram' ? <Instagram size={14} /> :
                           chan.icon === 'Phone' ? <Phone size={14} /> :
                           <Globe size={14} />}
                        </div>
                        <span className="text-xs font-black text-white truncate">{chan.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-purple-300 bg-purple-500/10 px-1.5 py-0.5 rounded block truncate">
                        {chan.tag}
                      </span>
                      <p className="text-[10px] text-slate-400 line-clamp-2">
                        {chan.desc}
                      </p>
                      <div className={`py-1 px-2 rounded-lg bg-gradient-to-l ${chan.color || 'from-purple-500 to-indigo-600'} text-slate-950 text-[10px] font-black text-center truncate`}>
                        {chan.actionText || 'زيارة البرنامج'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Large Save Button */}
              <div className="pt-2 flex justify-start">
                <button
                  type="submit"
                  className="px-8 py-4 bg-gradient-to-l from-teal-500 via-emerald-500 to-teal-600 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-sm font-black rounded-2xl cursor-pointer shadow-xl shadow-teal-950/60 active:scale-95 transition-all flex items-center justify-center gap-2.5"
                >
                  <Check size={18} className="stroke-[3]" />
                  <span>حفظ وتطبيق تعديلات تواصل معنا فورياً في السحابة 💾☁️</span>
                </button>
              </div>

            </form>
          </div>
        )}

        {/* TAB 6: FOOTER CONFIGURATION */}
        {activeTab === 'footer' && (
          <div className="space-y-6 text-right" dir="rtl">
            <div className="border-b border-white/5 pb-4">
              <h3 className="text-base sm:text-lg font-black text-white flex flex-wrap items-center gap-2">
                <Settings className="text-amber-500 animate-spin-slow" size={18} />
                <span>إعدادات تذييل المتجر 📝 (الأعمدة والتوقيع وحقوق الملكية)</span>
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                تتيح لك هذه اللوحة تعديل نصوص وأعمدة تذييل المتجر، التوقيع البراندي (صنع بحب بواسطة دكتور حمد)، وحقوق الملكية.
              </p>
            </div>

            <form onSubmit={handleUpdateFooter} className="space-y-5 max-w-3xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">رقم الهاتف والدعم الفني</label>
                  <input
                    type="text"
                    value={footerPhone}
                    onChange={(e) => setFooterPhone(e.target.value)}
                    dir="ltr"
                    className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500/50 transition-all font-semibold font-mono"
                    placeholder="+964 770 000 0000 (واتساب دعم فوري)"
                  />
                  <span className="text-[10px] text-slate-500 block">سيظهر في أسفل المتجر كمنفذ للمحادثات والدعم المباشر.</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">البريد الإلكتروني للدعم</label>
                  <input
                    type="email"
                    value={footerEmail}
                    onChange={(e) => setFooterEmail(e.target.value)}
                    dir="ltr"
                    className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500/50 transition-all font-semibold font-mono"
                    placeholder="support@newphone.com"
                  />
                  <span className="text-[10px] text-slate-500 block">عنوان بريد المراسلات الرسمي لزبائن وشركاء المتجر.</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">العنوان أو المقر الجغرافي</label>
                <input
                  type="text"
                  value={footerAddress}
                  onChange={(e) => setFooterAddress(e.target.value)}
                  className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500/50 transition-all font-semibold"
                  placeholder="العراق - بغداد / شارع فلسطين"
                />
                <span className="text-[10px] text-slate-500 block">مكان المقر الرئيسي أو المستودع للتسليم.</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">حقوق الطبع والملكية (Copyright Line)</label>
                <textarea
                  value={footerCopyright}
                  onChange={(e) => setFooterCopyright(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500/50 transition-all font-semibold resize-none"
                  placeholder="جميع الحقوق محفوظة لمتجر نيو فون 2026..."
                />
                <span className="text-[10px] text-slate-500 block">السطر التعريفي للحقوق المطبوع في قاع الصفحة بالكامل.</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">اسم توقيع الإدارة (صُنع بحب بواسطة)</label>
                <input
                  type="text"
                  value={footerSignature}
                  onChange={(e) => setFooterSignature(e.target.value)}
                  className="w-full bg-[#1b2559]/30 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500/50 transition-all font-extrabold"
                  placeholder="دكتور حمد"
                />
                <span className="text-[10px] text-slate-400 block">التسمية البراندية التي تظهر في جملة «صنع بحب بواسطة دكتور حمد» في أسفل الموقع.</span>
              </div>

              {/* Custom Footers Section Titles & Labels */}
              <div className="border-t border-white/5 pt-5 mt-5 space-y-4">
                <h4 className="text-sm font-black text-amber-500 border-r-2 border-amber-500 pr-2">
                  تعديل عناوين ونصوص التذييل (الروابط والأقسام)
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/20 p-4 rounded-2xl border border-white/5">
                  {/* Column 1: Quick Links customized */}
                  <div className="space-y-4">
                    <div className="bg-[#0f172a]/40 p-3 rounded-xl border border-white/5">
                      <label className="text-xs font-black text-white block mb-1.5">عنوان قسم العمود الأول</label>
                      <input
                        type="text"
                        value={quickLinksTitle}
                        onChange={(e) => setQuickLinksTitle(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        placeholder="الروابط السريعة"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 block pr-1">نصوص روابط العمود الأول:</span>
                      
                      <div className="space-y-2">
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 1 (الصفحة الرئيسية)</label>
                          <input
                            type="text"
                            value={quickLinksText1}
                            onChange={(e) => setQuickLinksText1(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 2 (شحن ألعاب الموبايل)</label>
                          <input
                            type="text"
                            value={quickLinksText2}
                            onChange={(e) => setQuickLinksText2(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 3 (بطاقات كونسول)</label>
                          <input
                            type="text"
                            value={quickLinksText3}
                            onChange={(e) => setQuickLinksText3(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 4 (العملات الرقمية)</label>
                          <input
                            type="text"
                            value={quickLinksText4}
                            onChange={(e) => setQuickLinksText4(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 5 (تطبيقات بريميوم واشتراكات)</label>
                          <input
                            type="text"
                            value={quickLinksText5}
                            onChange={(e) => setQuickLinksText5(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 6 (تتبع طلباتي الحالية)</label>
                          <input
                            type="text"
                            value={quickLinksText6}
                            onChange={(e) => setQuickLinksText6(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Services / Consultations customized */}
                  <div className="space-y-4">
                    <div className="bg-[#0f172a]/40 p-3 rounded-xl border border-white/5">
                      <label className="text-xs font-black text-white block mb-1.5">عنوان قسم العمود الثاني</label>
                      <input
                        type="text"
                        value={servicesTitle}
                        onChange={(e) => setServicesTitle(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        placeholder="أقسام المنصة"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 block pr-1">نصوص روابط العمود الثاني:</span>
                      
                      <div className="space-y-2">
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 1 (شحن الألعاب الفوري)</label>
                          <input
                            type="text"
                            value={servicesText1}
                            onChange={(e) => setServicesText1(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 2 (العملات الرقمية والكروت)</label>
                          <input
                            type="text"
                            value={servicesText2}
                            onChange={(e) => setServicesText2(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 3 (السوشيال ميديا وتكبير الحسابات)</label>
                          <input
                            type="text"
                            value={servicesText3}
                            onChange={(e) => setServicesText3(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400">الرابط 4 (توصيل مستلزمات الألعاب)</label>
                          <input
                            type="text"
                            value={servicesText4}
                            onChange={(e) => setServicesText4(e.target.value)}
                            className="w-full bg-slate-900/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Us Management Section */}
              <div id="contact-us-management-panel" className="border-t border-white/5 pt-6 mt-6 space-y-6 text-right" dir="rtl">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
                    <Phone size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">التحكم الكامل بصفحة تواصل معنا (Contact Page Editor) 📱</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">عدل كافة قنوات ومحتويات صفحة الاتصال والدعم لتظهر لعملائك فوراً.</p>
                  </div>
                </div>

                {/* Main page Title and Desc */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/20 p-4 rounded-2xl border border-white/5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">عنوان الصفحة الرئيسي</label>
                    <input
                      type="text"
                      value={contactTitle}
                      onChange={(e) => setContactTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-extrabold focus:outline-none focus:border-amber-500/50"
                      placeholder="تواصل معنا - صفحات نيو فون الرسمية 📞"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">الوصف أو الفقرة الترحيبية</label>
                    <textarea
                      value={contactDesc}
                      onChange={(e) => setContactDesc(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-white resize-none focus:outline-none focus:border-amber-500/50"
                      placeholder="يسعدنا تواصلكم معنا عبر المنصات المعتمدة..."
                    />
                  </div>
                </div>

                {/* The 4 channels settings */}
                <div className="space-y-5">
                  {/* Channel 1: Telegram */}
                  <div className="bg-sky-500/5 border border-sky-500/10 rounded-3xl p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-sky-500/10 pb-2">
                      <span className="text-xs font-black text-sky-400 flex items-center gap-1.5">
                        <Send size={14} />
                        <span>قناة التليجرام الرسمية 📢</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">رابط القناة (URL)</label>
                        <input
                          type="text"
                          value={telegramLink}
                          onChange={(e) => setTelegramLink(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">معرف التليجرام (Tag/Handle)</label>
                        <input
                          type="text"
                          value={telegramTag}
                          onChange={(e) => setTelegramTag(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">نص الزر الإجرائي (Button Text)</label>
                        <input
                          type="text"
                          value={telegramActionText}
                          onChange={(e) => setTelegramActionText(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">وصف دلالي خاص بالقناة</label>
                        <input
                          type="text"
                          value={telegramDesc}
                          onChange={(e) => setTelegramDesc(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Channel 2: Whatsapp */}
                  <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2">
                      <span className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                        <MessageCircle size={14} />
                        <span>الدعم الفني والتحقق بالواتساب 💬</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">رابط المحادثة (URL or wa.me)</label>
                        <input
                          type="text"
                          value={whatsappLink}
                          onChange={(e) => setWhatsappLink(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">رقم الهاتف الظاهر (Tag)</label>
                        <input
                          type="text"
                          value={whatsappTag}
                          onChange={(e) => setWhatsappTag(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">نص الزر الإجرائي</label>
                        <input
                          type="text"
                          value={whatsappActionText}
                          onChange={(e) => setWhatsappActionText(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">وصف دعم الواتساب</label>
                        <input
                          type="text"
                          value={whatsappDesc}
                          onChange={(e) => setWhatsappDesc(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Channel 3: Instagram */}
                  <div className="bg-pink-500/5 border border-pink-500/10 rounded-3xl p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-pink-500/10 pb-2">
                      <span className="text-xs font-black text-pink-400 flex items-center gap-1.5">
                        <Instagram size={14} />
                        <span>منصة إنستغرام الرسمية 📸</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">رابط الحساب (Instagram URL)</label>
                        <input
                          type="text"
                          value={instagramLink}
                          onChange={(e) => setInstagramLink(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">معرف الحساب (Username Tag)</label>
                        <input
                          type="text"
                          value={instagramTag}
                          onChange={(e) => setInstagramTag(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">نص الزر الإجرائي</label>
                        <input
                          type="text"
                          value={instagramActionText}
                          onChange={(e) => setInstagramActionText(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">وصف حساب الإنستغرام</label>
                        <input
                          type="text"
                          value={instagramDesc}
                          onChange={(e) => setInstagramDesc(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Channel 4: Phone Support */}
                  <div className="bg-amber-500/5 border border-amber-500/10 rounded-3xl p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-amber-500/10 pb-2">
                      <span className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                        <Phone size={14} />
                        <span>الدعم المباشر والمبيعات الهاتفية 📞</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">رقم الهاتف للاتصال (Phone Link or Number)</label>
                        <input
                          type="text"
                          value={phoneLink}
                          onChange={(e) => setPhoneLink(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">الرقم الظاهر للزبائن (Tag Label)</label>
                        <input
                          type="text"
                          value={phoneTag}
                          onChange={(e) => setPhoneTag(e.target.value)}
                          dir="ltr"
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">نص زر الاتصال</label>
                        <input
                          type="text"
                          value={phoneActionText}
                          onChange={(e) => setPhoneActionText(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">وصف قسم الاتصال الهاتفي</label>
                        <input
                          type="text"
                          value={phoneDesc}
                          onChange={(e) => setPhoneDesc(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional sections: timing, warning */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/20 p-4 rounded-2xl border border-white/5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">أوقات وساعات العمل والرد للدعم الفني</label>
                    <textarea
                      value={workHoursDesc}
                      onChange={(e) => setWorkHoursDesc(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-medium focus:ring-0 focus:outline-none focus:border-amber-500/50"
                      placeholder="أوقات العمل بالتفصيل..."
                    />
                    <span className="text-[11px] text-slate-500 block">يدعم هذا الحقل حفظ الأسطر للترتيب المريح.</span>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">الملاحظة الأمنية التحذيرية أسفل صفحة الاتصال</label>
                    <textarea
                      value={securityNotice}
                      onChange={(e) => setSecurityNotice(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-medium focus:ring-0 focus:outline-none focus:border-amber-500/50"
                      placeholder="تحذير للمستخدمين لحماية حساباتهم..."
                    />
                    <span className="text-[11px] text-slate-500 block">ملاحظة الخصوصية والسلامة لتوعية العملاء من منتحلي الهوية.</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-start">
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-[#05091a] text-xs font-black rounded-xl cursor-pointer shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Check size={16} />
                  <span>حفظ وتطبيق إعدادات تذييل الصفحة الفورية 💾</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 8: 5 QUICK TABS CONFIGURATION */}
        {activeTab === 'quick_tabs' && (
          <div className="space-y-6 text-right font-sans animate-fade-in" dir="rtl">
            <div className="border-b border-white/5 pb-4">
              <h3 className="text-base sm:text-lg font-black text-white flex flex-wrap items-center gap-2">
                <Layers className="text-amber-500 animate-spin-slow" size={18} />
                <span>التحكم في الـ 5 تبويبات السريعة على الصفحة الرئيسية (5 Quick Tabs Editor) 🛸</span>
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                عدل الأسماء، اربط كل تبويب بقسم رئيسي أو فرعي من متجرك، واختر له الأيقونة المناسبة لتبسيط تصفح موقعك والوصول السريع لخدماتك.
              </p>
            </div>

            <form onSubmit={handleUpdateFooter} className="space-y-5 max-w-5xl">
              <div className="space-y-4">
                {/* Tab Editor Loop: 1 to 5 */}
                {[
                  { title: 'التبويب الأول (Tab 1)', stateName: tab1Name, setStateName: setTab1Name, stateCat: tab1CatId, setStateCat: setTab1CatId, stateSub: tab1SubId, setStateSub: setTab1SubId, stateIcon: tab1Icon, setStateIcon: setTab1Icon },
                  { title: 'التبويب الثاني (Tab 2)', stateName: tab2Name, setStateName: setTab2Name, stateCat: tab2CatId, setStateCat: setTab2CatId, stateSub: tab2SubId, setStateSub: setTab2SubId, stateIcon: tab2Icon, setStateIcon: setTab2Icon },
                  { title: 'التبويب الثالث (Tab 3)', stateName: tab3Name, setStateName: setTab3Name, stateCat: tab3CatId, setStateCat: setTab3CatId, stateSub: tab3SubId, setStateSub: setTab3SubId, stateIcon: tab3Icon, setStateIcon: setTab3Icon },
                  { title: 'التبويب الرابع (Tab 4)', stateName: tab4Name, setStateName: setTab4Name, stateCat: tab4CatId, setStateCat: setTab4CatId, stateSub: tab4SubId, setStateSub: setTab4SubId, stateIcon: tab4Icon, setStateIcon: setTab4Icon },
                  { title: 'التبويب الخامس (Tab 5)', stateName: tab5Name, setStateName: setTab5Name, stateCat: tab5CatId, setStateCat: setTab5CatId, stateSub: tab5SubId, setStateSub: setTab5SubId, stateIcon: tab5Icon, setStateIcon: setTab5Icon }
                ].map((t, index) => (
                  <div key={index} className="bg-slate-950/20 p-4 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <span className="text-xs font-black text-amber-500">{t.title}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Name Input */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300 block">اسم التبويب الظاهر للزبائن</label>
                        <input
                          type="text"
                          value={t.stateName}
                          onChange={(e) => t.setStateName(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                          placeholder="مثال: ألعاب موبايل، شدات، الخ"
                        />
                      </div>

                      {/* Category Selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300 block">رابط القسم الرئيسي (Category)</label>
                        <select
                          value={t.stateCat}
                          onChange={(e) => t.setStateCat(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500/50"
                        >
                          <option value="">-- اختر القسم رئيسي --</option>
                          <option value="all">الكل (الأقسام مجتمعة)</option>
                          {categoriesOrder.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Subcategory Selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block">رابط القسم الفرعي (Subcategory - اختياري)</label>
                        <select
                          value={t.stateSub}
                          onChange={(e) => t.setStateSub(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500/50"
                        >
                          <option value="">بدون قسم فرعي (يرتبط بالرئيسي فقط)</option>
                          {categoriesOrder.map(cat => {
                            if (!cat.subs) return null;
                            return cat.subs.map(subId => (
                              <option key={subId} value={subId}>
                                {cat.label} ← {(SUBCATEGORIES_LABELS[subId] || subId).toUpperCase()}
                              </option>
                            ));
                          })}
                        </select>
                      </div>

                      {/* Icon Selection */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300 block">اختر أيقونة التبويب</label>
                        <select
                          value={t.stateIcon}
                          onChange={(e) => t.setStateIcon(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-amber-500/50"
                        >
                          <option value="Gamepad">🎮 يد تحكم للألعاب (Gamepad)</option>
                          <option value="Gamepad2">🕹️ جهاز ألعاب متطور (Gamepad2)</option>
                          <option value="Coins">🪙 عملات رقمية (Coins)</option>
                          <option value="Smartphone">📱 هاتف محمول (Smartphone)</option>
                          <option value="Share2">🔗 مشاركة وتواصل (Share2)</option>
                          <option value="Tv">📺 تلفزيون وشاشات (Tv)</option>
                          <option value="Sparkles">✨ بريق وومضات (Sparkles)</option>
                          <option value="Star">⭐ كوكب نجمي (Star)</option>
                          <option value="Layers">🥞 طبقات خدمات (Layers)</option>
                          <option value="Trophy">🏆 كأس البطولة والجوائز (Trophy)</option>
                          <option value="Gift">🎁 هدية الشحن والمكافآت (Gift)</option>
                          <option value="Heart">❤️ عشق واهتمام (Heart)</option>
                          <option value="ShoppingBag">🛍️ حقيبة تسوق (ShoppingBag)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex justify-start">
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-l from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-[#05091a] text-xs font-black rounded-xl cursor-pointer shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Check size={16} />
                  <span>حفظ وتطبيق إعدادات الـ 5 تبويبات السريعة 💾</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 5: MANAGING ORDERS IN REALTIME */}
        {activeTab === 'orders' && (
          <div className="space-y-6 text-right font-sans animate-fade-in" dir="rtl">
            <div className="bg-[#090e2d]/60 border border-white/10 p-5 rounded-3xl backdrop-blur-md flex flex-col md:flex-row gap-4 items-center justify-between">
              <div>
                <h3 className="text-base font-black text-amber-500 flex items-center gap-2">
                  <span>إدارة طلبات وفواتير الزبائن الحالية 📦</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">
                  تابع طلبات عملائك، وافحص آيديهات الشحن، وحدث حالات الشحن (معلق، قيد التحقق، جاري الشحن التلقائي التراكمي، مكتمل، مرفوض) لتنعكس فورياً للزبون في صفحة التتبع ثانية بثانية.
                </p>
              </div>

              {/* Counts summary widgets */}
              <div className="flex gap-2 flex-wrap justify-end">
                <span className="text-[10px] font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-lg">
                  المعلقة: {orders.filter(o => o.status === 'PENDING' || !o.status).length}
                </span>
                <span className="text-[10px] font-extrabold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-lg">
                  المعالجة: {orders.filter(o => o.status === 'PROCESSING').length}
                </span>
                <span className="text-[10px] font-extrabold bg-violet-500/10 text-violet-400 border border-violet-500/20 px-3 py-1 rounded-lg">
                  جاري الشحن: {orders.filter(o => o.status === 'CHARGING').length}
                </span>
                <span className="text-[10px] font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-lg">
                  المكتملة: {orders.filter(o => o.status === 'COMPLETED').length}
                </span>
                <span className="text-[10px] font-extrabold bg-rose-500/10 text-rose-455 border border-rose-500/20 px-3 py-1 rounded-lg">
                  المرفوضة: {orders.filter(o => o.status === 'FAILED').length}
                </span>
              </div>
            </div>

            <AdminOrdersFilterAndList 
              orders={orders} 
              updateOrderStatus={updateOrderStatus} 
              deleteOrder={deleteOrder} 
              showToast={showToast}
            />
          </div>
        )}

        {/* TAB 4: RESET STORE SETUP */}
        {activeTab === 'reset' && (
          <div className="space-y-6 text-center py-6">
            <div className="inline-flex p-4 rounded-full bg-rose-500/10 text-rose-450 border border-rose-500/20">
              <AlertTriangle size={48} className="animate-pulse" />
            </div>

            <div className="max-w-md mx-auto space-y-4">
              <h3 className="text-lg font-black text-white">منطقة إعادة الهيكلة والتصفير</h3>
              <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                عند النقر على هذا الخيار، سيتم حذف جميع المنتجات، والأسعار المقررة، والإعلانات، وبث الإشعارات الحالية، وإعادة تحميل القيم والأسعار الأصلية للملف ومطابقتها للتحديث المكتبي.
              </p>
            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={handleResetApp}
                className="px-8 py-3.5 bg-rose-500 hover:bg-rose-600 text-slate-950 text-xs font-black rounded-xl cursor-pointer shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 border border-rose-400/20"
              >
                <RefreshCw size={16} />
                <span>تنفيذ وبدء إعادة ضبط قواعد البيانات بالكامل 🔄</span>
              </button>
            </div>

            <div className="max-w-md mx-auto space-y-4 border-t border-white/5 pt-6 mt-6">
              <h3 className="text-sm font-extrabold text-amber-400">تصفير المنتجات تمهيداً للنشر 🚀</h3>
              <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                يقوم تصفير كل المنتجات السابقة بجعل الموقع جاهزاً كلياً لاستقبال مدخلاتك وتحميلها يدوياً بنفسك.
              </p>
              <div className="flex justify-center pt-2">
                <button
                  onClick={() => {
                    requestConfirm(
                      "⚠️ هل أنت متأكد من تصفير المنتجات؟",
                      "هل أنت متأكد من تصفير وطلب مسح جميع المنتجات المضافة بالكامل فورياً؟ هذا الإجراء لا يمكن التراجع عنه.",
                      async () => {
                        setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                        const ok = await clearProducts();
                        if (ok) {
                          showToast("تم تصفير وإفراغ جميع المنتجات بنجاح! التطبيق جاهز للنشر 🚀");
                        }
                      }
                    );
                  }}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-605 text-slate-950 text-xs font-black rounded-xl cursor-pointer shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 border border-amber-400/20"
                >
                  <Trash2 size={16} />
                  <span>تصفير وإفراغ جميع المنتجات نهائياً 🗑️</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: MANAGING INVESTOR STORES */}
        {activeTab === 'stores' && (
          <div className="space-y-5 text-right font-sans animate-fade-in" dir="rtl">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4">
              <Store className="text-amber-500 shrink-0" size={20} />
              <h2 className="text-lg font-black text-white">إدارة وإعداد متاجر المستثمرين الشركاء 🏪</h2>
            </div>

            {/* Form to Add / Edit investor store */}
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                if (!adminStoreName || !adminStoreOwner || !adminStoreDesc) {
                  setErrorAlert('يرجى كتابة اسم المتجر، اسم المالك، ووصف المتجر.');
                  return;
                }
                const storePayload: InvestorStore = {
                  id: editingStoreId || 'store-' + Date.now(),
                  name: adminStoreName,
                  ownerName: adminStoreOwner,
                  description: adminStoreDesc,
                  image: adminStoreImage || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200&auto=format&fit=crop',
                  telegram: adminStoreTelegram || undefined,
                  whatsapp: adminStoreWhatsapp || undefined,
                  createdAt: editingStoreId ? undefined : new Date().toISOString()
                };

                let success = false;
                if (editingStoreId) {
                  success = await updateInvestorStore(editingStoreId, storePayload);
                  if (success) showToast('تم تحديث بيانات متجر المستثمر بنجاح! ✨');
                } else {
                  success = await addInvestorStore(storePayload);
                  if (success) showToast('تمت إضافة متجر المستثمر الشريك بنجاح! ⚡');
                }

                if (success) {
                  setAdminStoreName('');
                  setAdminStoreOwner('');
                  setAdminStoreDesc('');
                  setAdminStoreImage('');
                  setAdminStoreTelegram('');
                  setAdminStoreWhatsapp('');
                  setEditingStoreId(null);
                } else {
                  setErrorAlert('فشلت مزامنة بيانات المتجر مع السيرفر الفرعي.');
                }
              }}
              className="p-5 bg-slate-950/40 rounded-2xl border border-white/5 space-y-4"
            >
              <h3 className="text-sm font-extrabold text-amber-400 flex items-center justify-end gap-1.5">
                <Plus size={16} />
                <span>{editingStoreId ? 'تعديل بيانات المتجر المحدد ✏️' : 'إضافة متجر مستثمر شريك جديد 📋'}</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-extrabold uppercase">اسم المتجر الاستثماري *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: متجر نيو فون الذهبي"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-right font-sans font-bold"
                    value={adminStoreName}
                    onChange={(e) => setAdminStoreName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-extrabold uppercase">اسم المستثمر (المالك) *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: أبو حيدر لخدمات الشحن"
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-right font-sans font-bold"
                    value={adminStoreOwner}
                    onChange={(e) => setAdminStoreOwner(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-[10px] text-slate-400 font-extrabold uppercase">صورة شعار المتجر (رابط أو رفع) 🖼️</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="سيظهر الرابط هنا أو قم برفع المقطع"
                      className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-[11px] font-mono outline-none focus:border-amber-500 transition-colors text-left"
                      value={adminStoreImage}
                      onChange={(e) => setAdminStoreImage(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById('upload-store-logo')?.click()}
                      className="px-3 bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 font-bold text-xs text-amber-400 rounded-xl border border-amber-500/20 active:scale-95 transition-all shrink-0 cursor-pointer"
                    >
                      <Upload size={14} />
                    </button>
                    <input
                      id="upload-store-logo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, (base64) => setAdminStoreImage(base64))}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 text-right md:col-span-2">
                  <label className="text-[10px] text-slate-400 font-extrabold uppercase">نبذة وتفاصيل المتجر (الوصف المعروض للمشترين) *</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="مثال: متجر مستقل يشرف عليه المستثمر لتقديم باقات الشحن الفوري لكل أشكال الألعاب برعاية حماية نيو فون..."
                    className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3.5 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-right resize-none font-sans font-medium"
                    value={adminStoreDesc}
                    onChange={(e) => setAdminStoreDesc(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5 text-right">
                    <label className="text-[10px] text-slate-400 font-extrabold uppercase">رقم واتساب الشحن</label>
                    <input
                      type="text"
                      placeholder="مثال: 9647700000000"
                      className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-left font-mono"
                      value={adminStoreWhatsapp}
                      onChange={(e) => setAdminStoreWhatsapp(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5 text-right">
                    <label className="text-[10px] text-slate-400 font-extrabold uppercase">يوزر تليجرام المالك</label>
                    <input
                      type="text"
                      placeholder="مثال: newphone_partner"
                      className="w-full bg-[#11193d]/80 text-white rounded-xl border border-white/10 px-3 py-2.5 text-xs outline-none focus:border-amber-500 transition-colors text-left font-mono"
                      value={adminStoreTelegram}
                      onChange={(e) => setAdminStoreTelegram(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 justify-end pt-2">
                {editingStoreId && (
                  <button
                    type="button"
                    onClick={() => {
                      setAdminStoreName('');
                      setAdminStoreOwner('');
                      setAdminStoreDesc('');
                      setAdminStoreImage('');
                      setAdminStoreTelegram('');
                      setAdminStoreWhatsapp('');
                      setEditingStoreId(null);
                    }}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-[#1a234a] text-slate-350 font-bold rounded-xl text-xs cursor-pointer transition-colors"
                  >
                    إلغاء التعديل والتراجع
                  </button>
                )}
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs cursor-pointer shadow-lg active:scale-95 transition-all text-center flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>{editingStoreId ? 'تطبيق وحفظ التعديلات الحالية 💾' : 'إنشاء وحفظ بيانات المتجر الجديد 🚀'}</span>
                </button>
              </div>
            </form>

            {/* List of current investor stores */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-slate-300 border-r-4 border-amber-500 pr-2">مستودع المتاجر المستقلة المسجلة ({investorStores.length})</h3>
              
              {investorStores.length === 0 ? (
                <div className="p-8 text-center bg-[#090e2d]/40 rounded-2xl border border-dashed border-white/8 text-slate-400 font-bold text-xs">
                  لا توجد حالياً متاجر شركاء مسجلة بالمنصة. استخدم النموذج أعلاه لإضافة أول متجر شريك!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {investorStores.map((store) => (
                    <div 
                      key={store.id} 
                      className="p-5 rounded-2xl bg-[#090e23]/50 border border-white/5 flex flex-col justify-between hover:border-amber-500/20 transition-all duration-300"
                    >
                      <div className="space-y-3">
                        <div className="flex gap-3 items-start">
                          <img 
                            src={store.image || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=150&auto=format&fit=crop'} 
                            alt={store.name}
                            loading="lazy"
                            decoding="async"
                            className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0 bg-slate-900"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="font-extrabold text-sm text-white select-all">{store.name}</h4>
                            <p className="text-[11px] text-slate-450 mt-0.5">المالك: <span className="text-amber-500 font-bold">{store.ownerName}</span></p>
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 leading-relaxed font-medium">
                          {store.description}
                        </p>

                        <div className="flex flex-wrap gap-2 pt-1 text-[10px] text-slate-400">
                          {store.whatsapp && <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md">واتساب: {store.whatsapp}</span>}
                          {store.telegram && <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-md">تليجرام: @{store.telegram}</span>}
                        </div>
                      </div>

                      <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[9px] text-slate-500 font-bold font-mono">ID: {store.id}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingStoreId(store.id);
                              setAdminStoreName(store.name);
                              setAdminStoreOwner(store.ownerName);
                              setAdminStoreDesc(store.description);
                              setAdminStoreImage(store.image || '');
                              setAdminStoreTelegram(store.telegram || '');
                              setAdminStoreWhatsapp(store.whatsapp || '');
                              // Scroll page to top smoothly to focus on the form
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="px-3 py-1.5 bg-amber-500/15 text-amber-400 hover:bg-amber-500 hover:text-slate-950 text-xs font-bold rounded-lg border border-amber-500/20 transition-all cursor-pointer"
                          >
                            تعديل ✏️
                          </button>
                          <button
                            onClick={() => {
                              requestConfirm(
                                "⚠️ تأكيد حذف متجر المستثمر الشريك",
                                `هل أنت متأكد تماماً من رغبتك في حذف متجر "${store.name}"؟ حذف المتجر لن يمسح المنتجات المنسوبة إليه تلقائياً بل سيلغي انتسابها فقط. هذا الإجراء غير قابل للتراجع.`,
                                async () => {
                                  setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                                  const success = await deleteInvestorStore(store.id);
                                  if (success) {
                                    showToast("تم حذف متجر المستثمر بنجاح! 🗑️");
                                  } else {
                                    setErrorAlert("حدث خطأ أثناء الاتصال بقاعدة البيانات لحذف المتجر.");
                                  }
                                }
                              );
                            }}
                            className="px-3 py-1.5 bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-bold rounded-lg border border-rose-500/20 transition-all cursor-pointer"
                          >
                            حذف 🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: LUCKY WHEEL & MAINTENANCE COUPONS (عجلة الحظ) */}
        {activeTab === 'lucky_wheel' && (
          <AdminLuckyWheelManagement showToast={showToast} />
        )}

        {/* TAB: ANALYTICS & VISITORS (تحليل) */}
        {activeTab === 'analytics' && (
          <AdminAnalyticsTab />
        )}

        {/* TAB: USER PERSONAL OFFERS & PRIVATE MESSAGES (عروض ورسائل العملاء) */}
        {activeTab === 'user_inbox' && (
          <AdminUserInboxTab showToast={showToast} />
        )}

      </div>

      {/* Custom Confirmation Modal */}
      {confirmConfig.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in text-right" dir="rtl">
          <div className="w-full max-w-md bg-[#090e2d]/95 border border-white/10 rounded-3xl p-6 shadow-3xl space-y-6 animate-scale-up">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <AlertTriangle size={22} className="stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">{confirmConfig.title}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">يرجى تأكيد الإجراء للمتابعة</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
              {confirmConfig.message}
            </p>

            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-755 text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer box-border"
              >
                تراجع / إلغاء
              </button>
              <button
                onClick={confirmConfig.onConfirm}
                className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-black rounded-xl cursor-pointer shadow-red-500/10 shadow-lg active:scale-95 transition-all box-border"
              >
                موافق، تفويض الإجراء 🗑️
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// Custom minimal helper microcomponent for broadcast icon
function MegaphoneIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.size || "24"}
      height={props.size || "24"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <path d="m3 11 18-5v12L3 13v-2Z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}
