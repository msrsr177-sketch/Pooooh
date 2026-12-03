export const isAdminEmail = (email?: string | null): boolean => ['hmdhadi07@gmail.com', 'bomastoore@gmail.com'].includes(email?.toLowerCase() || '');
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Product, CartItem, Order, AdBanner, NotificationItem, CategoryOrderItem, FooterConfig, InvestorStore, WheelSegment, WheelCodeItem, UsedWheelCodeItem } from '../types';
import { PRODUCTS, AD_BANNERS, CATEGORIES_ORDER } from '../utils/data';
import { doc, getDoc, setDoc, collection, query, where, onSnapshot, deleteDoc, getDocFromServer } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { showLocalNotification } from '../utils/notificationsHelper';

function autoCorrectProductSubcategory(p: Product): Product {
  const correctedProduct = { ...p };
  
  if (correctedProduct.category === 'games' && (!correctedProduct.subcategory || correctedProduct.subcategory === 'mobile_game' || correctedProduct.subcategory === 'all_sub')) {
    const nameLow = correctedProduct.name.toLowerCase();
    if (nameLow.includes('نيو ستيت') || nameLow.includes('state') || nameLow.includes('nc')) {
      correctedProduct.subcategory = 'mobile_game_new_state';
    } else if (nameLow.includes('ببجي') || nameLow.includes('pubg') || nameLow.includes('شدة') || nameLow.includes('شدات') || nameLow.includes('uc') || nameLow.includes('700')) {
      correctedProduct.subcategory = 'mobile_game_pubg';
    } else if (nameLow.includes('لودو') || nameLow.includes('ludo') || nameLow.includes('جوهر') || nameLow.includes('جواهر')) {
      correctedProduct.subcategory = 'mobile_game_ludo';
    } else if (nameLow.includes('بيس') || nameLow.includes('pes') || nameLow.includes('كوينز') || nameLow.includes('coins')) {
      correctedProduct.subcategory = 'mobile_game_pes';
    } else if (nameLow.includes('فري فاير') || nameLow.includes('free fire') || nameLow.includes('freefire')) {
      correctedProduct.subcategory = 'mobile_game_free_fire';
    } else if (nameLow.includes('اف سي') || nameLow.includes('إف سي') || nameLow.includes('fc')) {
      correctedProduct.subcategory = 'mobile_game_fc';
    } else if (nameLow.includes('روبلوكس') || nameLow.includes('روبكس') || nameLow.includes('roblox') || nameLow.includes('robux')) {
      correctedProduct.subcategory = 'mobile_game_roblox';
    } else if (nameLow.includes('عملة') || nameLow.includes('عملات') || nameLow.includes('مبيعات') || nameLow.includes('باقة')) {
      correctedProduct.subcategory = 'mobile_game_pubg';
    } else {
      correctedProduct.subcategory = 'mobile_game';
    }
  }

  // Split old games category into console_games or mobile_games
  if (correctedProduct.category === 'games') {
    const sub = correctedProduct.subcategory || '';
    if (sub === 'xbox' || sub === 'ps' || sub === 'pc') {
      correctedProduct.category = 'console_games';
    } else {
      correctedProduct.category = 'mobile_games';
    }
  }

  // Ensure default type values exist for seamless subclassification tabs
  if (!correctedProduct.type || correctedProduct.type.trim() === '') {
    if (correctedProduct.subcategory === 'mobile_game_pubg') {
      correctedProduct.type = 'شدات';
    } else if (correctedProduct.subcategory === 'mobile_game_ludo') {
      if (correctedProduct.name.includes('ذهب') || correctedProduct.id.includes('gold')) {
        correctedProduct.type = 'ذهب يلا لودو 🪙';
      } else {
        correctedProduct.type = 'جواهر يلا لودو 💎';
      }
    } else if (correctedProduct.subcategory === 'mobile_game_free_fire') {
      correctedProduct.type = 'جواهر 💎';
    } else if (correctedProduct.subcategory === 'mobile_game_pes') {
      correctedProduct.type = 'كوينز ⚽';
    } else if (correctedProduct.subcategory === 'mobile_game_new_state') {
      correctedProduct.type = 'NC 🪙';
    } else if (correctedProduct.subcategory === 'mobile_game_roblox') {
      correctedProduct.type = 'روبكس 🧱';
    } else if (correctedProduct.subcategory === 'itunes') {
      correctedProduct.type = 'ايتونز 🍏';
    }
  }

  return correctedProduct;
}

interface StoreContextType {
  activePage: string; // 'home' | 'category' | 'history' | 'cart' | 'admin' | 'contact' | 'stores' | 'store-detail' | 'profile'
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  currentSearch: string;
  cart: CartItem[];
  orders: Order[];
  activeProductDetail: Product | null;
  sidebarOpen: boolean;
  isLoading: boolean;
  isDbQuotaExceeded: boolean;
  isOnline: boolean;
  isSyncingData: boolean;
  justReconnectedNotice: boolean;
  
  // Dynamic collections
  products: Product[];
  adBanners: AdBanner[];
  notifications: NotificationItem[];
  categoriesOrder: CategoryOrderItem[];
  investorStores: InvestorStore[];
  selectedStoreId: string | null;
  
  // Navigation
  navigateTo: (page: string, category?: string | null, subcategory?: string | null, pushHistory?: boolean) => void;
  goBack: () => void;
  setSearch: (search: string) => void;
  toggleSidebar: (open?: boolean) => void;
  setSelectedStoreId: (storeId: string | null) => void;
  isAiChatOpen: boolean;
  setIsAiChatOpen: (open: boolean) => void;
  toggleAiChat: (open?: boolean) => void;
  
  // Cart operations
  addToCart: (product: Product, quantity: number, fields?: Record<string, string>) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  
  // Checkout & Orders
  placeOrder: (customerName: string, customerPhone: string, customerEmail?: string) => Order;
  placeCustomOrder: (items: CartItem[], customerName: string, customerPhone: string, customerEmail?: string) => Promise<Order>;
  setActiveProductDetail: (product: Product | null) => void;
  triggerLoading: (duration?: number) => void;

  // Admin Actions to mutate store state
  customSubcategoryLabels: Record<string, string>;
  updateSubcategoryLabel: (key: string, label: string) => Promise<boolean>;
  updateCategoriesOrder: (newOrder: CategoryOrderItem[]) => Promise<boolean>;
  updateProductPrice: (productId: string, newPrice: number) => Promise<boolean>;
  updateProduct: (productId: string, updatedFields: Partial<Product>) => Promise<boolean>;
  addProduct: (product: Product) => Promise<boolean>;
  deleteProduct: (productId: string) => Promise<boolean>;
  applyDiscount: (productId: string, discount: { originalPrice: number; price: number; discountPercent?: number; discountBadge?: string }) => Promise<boolean>;
  removeDiscount: (productId: string) => Promise<boolean>;
  updateBanner: (bannerId: string, updatedFields: Partial<AdBanner>) => Promise<boolean>;
  addBanner: (banner: AdBanner) => Promise<boolean>;
  deleteBanner: (bannerId: string) => Promise<boolean>;
  addNotification: (notif: NotificationItem) => Promise<boolean>;
  deleteNotification: (id: string) => Promise<boolean>;
  resetStoreToDefault: () => Promise<boolean>;
  footerConfig: FooterConfig;
  updateFooterConfig: (config: FooterConfig) => Promise<boolean>;
  featuredAdProductId: string | null;
  updateFeaturedAdProductId: (id: string | null) => Promise<boolean>;
  clearProducts: () => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: 'PENDING' | 'PROCESSING' | 'CHARGING' | 'COMPLETED' | 'FAILED') => Promise<boolean>;
  deleteOrder: (orderId: string) => Promise<boolean>;
  
  // Investor store operations
  addInvestorStore: (store: InvestorStore) => Promise<boolean>;
  updateInvestorStore: (storeId: string, updatedFields: Partial<InvestorStore>) => Promise<boolean>;
  deleteInvestorStore: (storeId: string) => Promise<boolean>;

  // Lucky Wheel operations
  wheelSegments: WheelSegment[];
  wheelCodes: WheelCodeItem[];
  usedWheelCodes: UsedWheelCodeItem[];
  updateWheelSegments: (segments: WheelSegment[]) => Promise<boolean>;
  addWheelSegment: (segment: Omit<WheelSegment, 'id'>) => Promise<boolean>;
  editWheelSegment: (id: number, segment: Partial<WheelSegment>) => Promise<boolean>;
  deleteWheelSegment: (id: number) => Promise<boolean>;
  addWheelCode: (codeStr: string, note?: string, targetSegmentId?: number) => Promise<{ success: boolean; message: string }>;
  deleteWheelCode: (id: string) => Promise<boolean>;
  useWheelCode: (codeStr: string) => { success: boolean; message?: string; targetSegmentIndex: number; segment: WheelSegment };
  clearUsedWheelCodes: () => Promise<boolean>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// Default base notifications list
const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'تخفيض ناري: شدات ببجي 660 UC 🔥',
    desc: 'بأرخص سعر في العراق! وفر 2000 دينار واشحن فورياً بالآيدي الآن بـ 14,500 د.ع فقط.',
    badge: 'تخفيض كبير',
    badgeColor: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
    iconType: 'discount',
    productId: 'g-mob-pubg-2',
    category: 'games',
    time: 'الأربعاء 2 ديسمبر • 02:30 م',
    createdAt: '2026-12-02T14:30:00',
    code: 'NP_PUBG_15'
  },
  {
    id: 'notif-2',
    title: 'عرض خاص: عملات تيك توك الفورية 🪙',
    desc: 'شحن 1000 عملة تيك توك ذهبية للداعمين بأسعار مخفضة وتسليم رسمي سريع.',
    badge: 'عرض حصري',
    badgeColor: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    iconType: 'gift',
    productId: 'c-tiktok-1',
    category: 'currency',
    time: 'الأربعاء 2 ديسمبر • 11:15 ص',
    createdAt: '2026-12-02T11:15:00',
    code: 'NP_COINS'
  },
  {
    id: 'notif-3',
    title: 'اشتراك نتفليكس بريميوم UHD 🎬',
    desc: 'وفر أكثر من 40% واحصل على شاشة خاصة بك بالكامل بدقة 4K مع ضمان ذهبي بـ 6000 د.ع فقط!',
    badge: 'عروض جديدة',
    badgeColor: 'bg-teal-500/10 text-teal-400 border border-teal-500/20',
    iconType: 'new',
    productId: 'app-netflix-1',
    category: 'applications',
    time: 'الثلاثاء 1 ديسمبر • 08:15 م',
    createdAt: '2026-12-01T20:15:00',
    code: 'NP_NETFLIX'
  },
  {
    id: 'notif-4',
    title: 'باقة زيادة المتابعين الحقيقية 📈',
    desc: 'احصل على 10,000 متابع تيك توك حقيقي لترقية حسابك والتأهل لأرباح البثوث بثبات تام.',
    badge: 'تخفيض %20',
    badgeColor: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
    iconType: 'discount',
    productId: 'sm-boost-1',
    category: 'social_media',
    time: 'الإثنين 30 نوفمبر • 05:40 م',
    createdAt: '2026-11-30T17:40:00'
  }
];

const DEFAULT_INVESTOR_STORES: InvestorStore[] = [
  {
    id: 'store-lightning',
    name: 'متجر البرق السريع لشحن الألعاب ⚡',
    ownerName: 'المستثمر علي رعد',
    description: 'شحن فوري مباشر لجميع ألعاب كلاش أوف كلانس، كلاش رويال، وبطاقات الشحن بأسعار تنافسية جداً!',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400&auto=format&fit=crop',
    whatsapp: '9647701234567',
    telegram: 'Lightning_Store',
    createdAt: new Date().toISOString()
  },
  {
    id: 'store-phoenix',
    name: 'متجر الفينيق الرقمي 🔥',
    ownerName: 'المستثمر حسن البصري',
    description: 'شحن حسابات وأكواد فري فاير وببجي بأقل الأسعار في السوق وبطرق دفع متعددة وسهلة.',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=400&auto=format&fit=crop',
    whatsapp: '9647709876543',
    telegram: 'Phoenix_Store_IQ',
    createdAt: new Date().toISOString()
  }
];

export const DEFAULT_WHEEL_SEGMENTS: WheelSegment[] = [
  { id: 0, label: 'حظ أوفر', icon: '😢', color: '#1f1322', textColor: '#f43f5e', isHardLuck: true },
  { id: 1, label: 'كفر حماية سيليكون', icon: '🎁', color: '#831843', textColor: '#fbcfe8' },
  { id: 2, label: 'كيبل شحن سريع وكالة', icon: '⚡', color: '#78350f', textColor: '#fde68a' },
  { id: 3, label: 'باغة حماية شاشة نانو', icon: '🛡️', color: '#064e3b', textColor: '#a7f3d0' },
  { id: 4, label: 'خصم 50% تبديل بطارية', icon: '🔋', color: '#701a75', textColor: '#f5d0fe' },
  { id: 5, label: 'سماعة أذن سلكية هدية', icon: '🎧', color: '#1e3a5f', textColor: '#bae6fd' },
  { id: 6, label: 'ضيافة وقهوة نيو فون', icon: '☕', color: '#451a03', textColor: '#fed7aa' },
  { id: 7, label: 'شحن شدات / كوينز هدية', icon: '💫', color: '#854d0e', textColor: '#fef08a' }
];

export const DEFAULT_WHEEL_CODES: WheelCodeItem[] = [
  { id: 'c-1', code: 'NEW2026', note: 'كود ترحيبي لزبائن الصيانة', createdAt: new Date().toISOString() },
  { id: 'c-2', code: 'IPHONE15', note: 'صيانة تبديل شاشة أصلية', createdAt: new Date().toISOString() }
];

export const DEFAULT_USED_WHEEL_CODES: UsedWheelCodeItem[] = [
  { id: 'u-1', code: 'HMD123', usedAt: new Date(Date.now() - 3600000).toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }), resultLabel: 'حظ أوفر', resultIcon: '😢', note: 'المود التجريبي', isDemo: true }
];

// Helper to get first default subcategory for each category
export const getDefaultSubcategory = (category: string | null): string | null => {
  if (!category) return null;
  switch (category) {
    case 'mobile_games':
      return 'mobile_game_pubg';
    case 'console_games':
      return 'ps';
    case 'currency':
      return 'tiktok_coins';
    case 'applications':
      return 'netflix';
    case 'social_media':
      return 'boosting';
    default:
      return null;
  }
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const lastLoadedUser = useRef<string | null>(null);
  const [activePage, setActivePage] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [currentSearch, setCurrentSearch] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [activeProductDetail, setActiveProductDetailState] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDbQuotaExceeded, setIsDbQuotaExceeded] = useState<boolean>(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState<boolean>(false);

  const toggleAiChat = useCallback((open?: boolean) => {
    setIsAiChatOpen((prev) => (open !== undefined ? open : !prev));
  }, []);

  // Lucky wheel dynamic states
  const [wheelSegments, setWheelSegments] = useState<WheelSegment[]>(() => {
    try {
      const saved = localStorage.getItem('newphone_wheel_segments');
      return saved ? JSON.parse(saved) : DEFAULT_WHEEL_SEGMENTS;
    } catch {
      return DEFAULT_WHEEL_SEGMENTS;
    }
  });

  const [wheelCodes, setWheelCodes] = useState<WheelCodeItem[]>(() => {
    try {
      const saved = localStorage.getItem('newphone_wheel_codes');
      return saved ? JSON.parse(saved) : DEFAULT_WHEEL_CODES;
    } catch {
      return DEFAULT_WHEEL_CODES;
    }
  });

  const [usedWheelCodes, setUsedWheelCodes] = useState<UsedWheelCodeItem[]>(() => {
    try {
      const saved = localStorage.getItem('newphone_used_wheel_codes');
      return saved ? JSON.parse(saved) : DEFAULT_USED_WHEEL_CODES;
    } catch {
      return DEFAULT_USED_WHEEL_CODES;
    }
  });
  
  // Investor store dynamic states
  const [investorStores, setInvestorStores] = useState<InvestorStore[]>(() => {
    try {
      const saved = localStorage.getItem('bumastore_dyn_investor_stores');
      return saved ? JSON.parse(saved) : DEFAULT_INVESTOR_STORES;
    } catch {
      return DEFAULT_INVESTOR_STORES;
    }
  });
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

  const getHashForState = (page: string, category: string | null, subcategory: string | null): string => {
    if (page === 'category') {
      return `#/category/${category || ''}${subcategory ? '/' + subcategory : ''}`;
    } else if (page === 'cart') {
      return '#/cart';
    } else if (page === 'history') {
      return '#/history';
    } else if (page === 'admin') {
      return '#/admin';
    } else if (page === 'stores') {
      return '#/stores';
    } else if (page === 'store-detail') {
      return `#/stores/${selectedStoreId || ''}`;
    } else if (page === 'profile') {
      return '#/profile';
    } else {
      return '#/home';
    }
  };

  const setActiveProductDetail = (product: Product | null) => {
    // Override to enforce display-only catalog mode: do not open any details or shopping modal
    setActiveProductDetailState(null);
  };

  const [deletedProductIds, setDeletedProductIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bumastore_deleted_product_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [deletedBannerIds, setDeletedBannerIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bumastore_deleted_banner_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Dynamic States
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const deletedSaved = localStorage.getItem('bumastore_deleted_product_ids');
      const delIds = deletedSaved ? JSON.parse(deletedSaved) : [];
      const saved = localStorage.getItem('bumastore_dyn_products');
      const baseProducts = PRODUCTS.map(autoCorrectProductSubcategory).filter(p => !delIds.includes(p.id));
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        const corrected = parsed.map(autoCorrectProductSubcategory).filter(p => !delIds.includes(p.id));
        
        // Filter out outdated and merge missing default PRODUCTS
        const outdatedIds = ['c-itunes-1', 'g-ps-1', 'g-mob-ff-1', 'app-videostar-1', 'prod_icloud_official', 'prod_icloud_us'];
        const filtered = corrected.filter(p => !outdatedIds.includes(p.id));
        const merged = [...filtered];
        baseProducts.forEach(defaultProd => {
          if (!merged.some(p => p.id === defaultProd.id) && !delIds.includes(defaultProd.id)) {
            merged.push(defaultProd);
          }
        });
        return merged;
      }
      return baseProducts;
    } catch {
      return PRODUCTS.map(autoCorrectProductSubcategory);
    }
  });

  const [adBanners, setAdBanners] = useState<AdBanner[]>(() => {
    try {
      const deletedSaved = localStorage.getItem('bumastore_deleted_banner_ids');
      const delBannerIds = deletedSaved ? JSON.parse(deletedSaved) : [];
      const saved = localStorage.getItem('bumastore_dyn_banners');
      const excludedCats = ['app_dev', 'promotion', 'design', 'ads'];
      if (saved) {
        const parsed = JSON.parse(saved) as AdBanner[];
        const filtered = parsed.filter(ad => !delBannerIds.includes(ad.id) && !excludedCats.includes(ad.categoryLink));
        const merged = [...filtered];
        // Ensure all default AD_BANNERS are present in the list
        AD_BANNERS.forEach(defaultAd => {
          if (!merged.some(ad => ad.id === defaultAd.id) && !delBannerIds.includes(defaultAd.id) && !excludedCats.includes(defaultAd.categoryLink)) {
            merged.push(defaultAd);
          }
        });
        return merged;
      }
      return AD_BANNERS.filter(ad => !delBannerIds.includes(ad.id) && !excludedCats.includes(ad.categoryLink));
    } catch {
      return AD_BANNERS;
    }
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('bumastore_dyn_notifs');
      return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  });

  // Native notification trigger on incoming messages/offers with dynamic web-audio chime
  const prevNotifsCountRef = useRef<number>(-1);
  useEffect(() => {
    if (notifications.length > 0) {
      if (prevNotifsCountRef.current !== -1 && notifications.length > prevNotifsCountRef.current) {
        // A new notification was added! Determine the latest added one
        const latestNotif = notifications[0]; 
        if (latestNotif) {
          try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            // Pleasant notification chime
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
            osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.1); // A5
            
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.45);
            
            osc.start();
            osc.stop(ctx.currentTime + 0.5);
          } catch (e) {
            // Audio context blocked by user interaction gesture
          }

          // Using our robust native + web local notification helper
          showLocalNotification(`📱 ${latestNotif.title}`, latestNotif.desc);
        }
      }
      prevNotifsCountRef.current = notifications.length;
    }
  }, [notifications]);

  // Cart Local Persistence
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const userSuffix = currentUser?.uid || 'guest';
      const savedSpecific = localStorage.getItem(`bumastore_cart_${userSuffix}`);
      if (savedSpecific) return JSON.parse(savedSpecific);
      
      const savedGlobal = localStorage.getItem('bumastore_cart');
      return savedGlobal ? JSON.parse(savedGlobal) : [];
    } catch {
      return [];
    }
  });

  // Orders Local Persistence
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const userSuffix = currentUser?.uid || 'guest';
      const savedSpecific = localStorage.getItem(`bumastore_orders_${userSuffix}`);
      if (savedSpecific) return JSON.parse(savedSpecific);

      const savedGlobal = localStorage.getItem('bumastore_orders');
      return savedGlobal ? JSON.parse(savedGlobal) : [];
    } catch {
      return [];
    }
  });

  // Real-time synchronization of orders from cloud Firestore
  useEffect(() => {
    if (!currentUser) return;
    
    let unsubscribe: () => void;
    
    if (isAdminEmail(currentUser?.email)) {
      // Admin sees ALL orders
      try {
        const q = query(collection(db, 'orders'));
        unsubscribe = onSnapshot(q, (snapshot) => {
          const cloudOrders: Order[] = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            cloudOrders.push(data as Order);
          });
          // Sort in-memory by date desc
          cloudOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setOrders(cloudOrders);
          const userSuffix = currentUser.uid;
          localStorage.setItem(`bumastore_orders_${userSuffix}`, JSON.stringify(cloudOrders));
        }, (err) => {
          console.warn('Silent fallback: Admin orders sub failed', err);
          if (err.code === 'resource-exhausted' || err.message?.includes('quota') || err.message?.includes('Quota')) {
            setIsDbQuotaExceeded(true);
            if (unsubscribe) {
              try { unsubscribe(); } catch (unsubErr) { console.error(unsubErr); }
            }
          }
        });
      } catch (err) {
        console.warn('Could not launch admin orders observer', err);
      }
    } else {
      // Regular user sees only their own orders
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', currentUser.uid)
        );
        unsubscribe = onSnapshot(q, (snapshot) => {
          const cloudOrders: Order[] = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            cloudOrders.push(data as Order);
          });
          // Sort in-memory by date desc
          cloudOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setOrders(cloudOrders);
          const userSuffix = currentUser.uid;
          localStorage.setItem(`bumastore_orders_${userSuffix}`, JSON.stringify(cloudOrders));
        }, (err) => {
          console.warn('Silent fallback: User orders sub failed', err);
          if (err.code === 'resource-exhausted' || err.message?.includes('quota') || err.message?.includes('Quota')) {
            setIsDbQuotaExceeded(true);
            if (unsubscribe) {
              try { unsubscribe(); } catch (unsubErr) { console.error(unsubErr); }
            }
          }
        });
      } catch (err) {
        console.warn('Could not launch user orders observer', err);
      }
    }
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [currentUser]);

  const [customSubcategoryLabels, setCustomSubcategoryLabels] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('bumastore_custom_subcategory_labels');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [footerConfig, setFooterConfig] = useState<FooterConfig>(() => {
    const defaults: FooterConfig = {
      phone: '+964 770 000 0000',
      email: 'support@newphone.com',
      address: 'العراق - بغداد / شارع فلسطين',
      copyright: `© ${new Date().getFullYear()} نيو فون. جميع الحقوق محفوظة.`,
      signature: 'دكتور حمد',
      quickLinksTitle: 'الروابط السريعة',
      servicesTitle: 'أقسام المنصة',
      quickLinksText1: 'الصفحة الرئيسية',
      quickLinksText2: 'صيانة وتبديل شاشات 🛠️',
      quickLinksText3: 'برمجة وتفليش الهواتف ⚡',
      quickLinksText4: 'شحن العملات الرقمية USDT 🪙',
      quickLinksText5: 'تطبيقات بريميوم واشتراكات',
      quickLinksText6: 'تتبع طلباتي الحالية',
      servicesText1: 'صيانة الهواتف واستبدال القطع',
      servicesText2: 'برمجة وسوفتوير وفك الشفرات',
      servicesText3: 'العملات الرقمية والمحافظ',
      servicesText4: 'شحن ألعاب الموبايل والكونسل',
      tab1_name: 'صيانة الهواتف',
      tab1_catId: 'phone_maintenance',
      tab1_subId: '',
      tab1_icon: 'Wrench',
      tab2_name: 'برمجة وسوفتوير',
      tab2_catId: 'phone_software',
      tab2_subId: '',
      tab2_icon: 'Cpu',
      tab3_name: 'العملات الرقمية',
      tab3_catId: 'currency',
      tab3_subId: '',
      tab3_icon: 'Coins',
      tab4_name: 'ألعاب الموبايل',
      tab4_catId: 'mobile_games',
      tab4_subId: '',
      tab4_icon: 'Smartphone',
      tab5_name: 'تطبيقات بريميوم',
      tab5_catId: 'applications',
      tab5_subId: '',
      tab5_icon: 'Layers'
    };

    try {
      const saved = localStorage.getItem('bumastore_footer_config');
      if (!saved) return defaults;
      const parsed = JSON.parse(saved) as Partial<FooterConfig>;
      const merged: FooterConfig = { ...defaults, ...parsed };
      if (!parsed.signature || parsed.signature === 'نيو فون الرئيسي' || parsed.signature === 'الدكتور حمد' || parsed.signature.includes('Buma') || parsed.signature.includes('بومة')) {
        merged.signature = 'دكتور حمد';
      }
      if (!parsed.copyright || parsed.copyright.includes('Buma') || parsed.copyright.includes('بومة')) {
        merged.copyright = `© ${new Date().getFullYear()} نيو فون. جميع الحقوق محفوظة.`;
      }
      return merged;
    } catch {
      return defaults;
    }
  });

  const [categoriesOrder, setCategoriesOrder] = useState<CategoryOrderItem[]>(() => {
    const excludedCats = ['app_dev', 'promotion', 'design', 'ads'];
    try {
      const saved = localStorage.getItem('bumastore_dyn_categories_order');
      if (saved) {
        const parsed = JSON.parse(saved) as CategoryOrderItem[];
        if (parsed.some(c => c.id === 'games') || !parsed.some(c => c.id === 'phone_maintenance') || !parsed.some(c => c.id === 'icloud')) {
          return CATEGORIES_ORDER;
        }
        return parsed.filter(c => !excludedCats.includes(c.id)).map(c => {
          if (c.id === 'phone_maintenance' || c.id === 'phone_software') {
            return { ...c, hasSub: false, subs: undefined };
          }
          return c;
        });
      }
      return CATEGORIES_ORDER;
    } catch {
      return CATEGORIES_ORDER;
    }
  });

  const [featuredAdProductId, setFeaturedAdProductId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('bumastore_featured_ad_product_id');
    } catch {
      return null;
    }
  });

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSyncingData, setIsSyncingData] = useState<boolean>(false);
  const [justReconnectedNotice, setJustReconnectedNotice] = useState<boolean>(false);
  const wasOfflineRef = useRef<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  // Dynamic Store Data synchronization (supports offline IndexedDB cache + automatic background sync on reconnect)
  const syncStoreConfiguration = useCallback(async (forceServer = false) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false && forceServer) {
      return;
    }
    if (forceServer) {
      setIsSyncingData(true);
    }
    try {
      const storeDocRef = doc(db, 'globals', 'store');
      let docSnap;
      if (forceServer) {
        try {
          docSnap = await getDocFromServer(storeDocRef);
        } catch {
          docSnap = await getDoc(storeDocRef);
        }
      } else {
        docSnap = await getDoc(storeDocRef);
      }
      if (docSnap.exists()) {
        const cloudData = docSnap.data();
          
          const cloudDeletedProductIds = cloudData.deletedProductIds && Array.isArray(cloudData.deletedProductIds) ? cloudData.deletedProductIds : [];
          const cloudDeletedBannerIds = cloudData.deletedBannerIds && Array.isArray(cloudData.deletedBannerIds) ? cloudData.deletedBannerIds : [];

          setDeletedProductIds(cloudDeletedProductIds);
          setDeletedBannerIds(cloudDeletedBannerIds);
          localStorage.setItem('bumastore_deleted_product_ids', JSON.stringify(cloudDeletedProductIds));
          localStorage.setItem('bumastore_deleted_banner_ids', JSON.stringify(cloudDeletedBannerIds));

          if (cloudData.products && Array.isArray(cloudData.products) && cloudData.products.length > 0) {
            const corrected = (cloudData.products as Product[]).map(autoCorrectProductSubcategory);
            const outdatedIds = ['c-itunes-1', 'g-ps-1', 'g-mob-ff-1', 'app-videostar-1', 'prod_icloud_official', 'prod_icloud_us'];
            const filtered = corrected.filter(p => !outdatedIds.includes(p.id) && !cloudDeletedProductIds.includes(p.id));
            const merged = [...filtered];
            let hasNewMerged = false;
            
            PRODUCTS.map(autoCorrectProductSubcategory).forEach(defaultProd => {
              if (!merged.some(p => p.id === defaultProd.id) && !cloudDeletedProductIds.includes(defaultProd.id)) {
                merged.push(defaultProd);
                hasNewMerged = true;
              }
            });

            setProducts(merged);
            localStorage.setItem('bumastore_dyn_products', JSON.stringify(merged));

            // Auto-persist new default products to cloud Firestore if admin logs in
            const isOldClean = corrected.length !== filtered.length;
            if ((hasNewMerged || isOldClean) && currentUser && isAdminEmail(currentUser?.email)) {
              try {
                const docRef = doc(db, 'globals', 'store');
                await setDoc(docRef, {
                  products: merged,
                  deletedProductIds: cloudDeletedProductIds,
                  lastUpdated: new Date().toISOString(),
                  updatedBy: currentUser.email
                }, { merge: true });
                console.log('Firebase Store configuration successfully merged and synchronized with new packages.');
              } catch (setErr) {
                console.warn('Could not auto-sync new packages to firestore', setErr);
              }
            }
          } else {
            const baseProducts = PRODUCTS.map(autoCorrectProductSubcategory).filter(p => !cloudDeletedProductIds.includes(p.id));
            setProducts(baseProducts);
            localStorage.setItem('bumastore_dyn_products', JSON.stringify(baseProducts));
            
            if (currentUser && isAdminEmail(currentUser?.email)) {
              try {
                const docRef = doc(db, 'globals', 'store');
                await setDoc(docRef, {
                  products: baseProducts,
                  deletedProductIds: cloudDeletedProductIds,
                  lastUpdated: new Date().toISOString(),
                  updatedBy: currentUser.email
                }, { merge: true });
              } catch (setErr) {
                console.warn('Could not auto-sync initial packages to firestore', setErr);
              }
            }
          }
          if (cloudData.customSubcategoryLabels) {
            setCustomSubcategoryLabels(cloudData.customSubcategoryLabels);
            localStorage.setItem('bumastore_custom_subcategory_labels', JSON.stringify(cloudData.customSubcategoryLabels));
          }
          if (cloudData.footerConfig) {
            const rawCfg = cloudData.footerConfig as FooterConfig;
            const cleanedCfg: FooterConfig = {
              ...rawCfg,
              copyright: (rawCfg.copyright && !rawCfg.copyright.includes('بومة') && !rawCfg.copyright.includes('Buma'))
                ? rawCfg.copyright
                : `© ${new Date().getFullYear()} نيو فون. جميع الحقوق محفوظة.`,
              signature: (rawCfg.signature && !rawCfg.signature.includes('بومة') && !rawCfg.signature.includes('Buma') && rawCfg.signature !== 'نيو فون الرئيسي' && rawCfg.signature !== 'الدكتور حمد')
                ? rawCfg.signature
                : 'دكتور حمد'
            };
            setFooterConfig(cleanedCfg);
            localStorage.setItem('bumastore_footer_config', JSON.stringify(cleanedCfg));
          }
          if (cloudData.categoriesOrder && Array.isArray(cloudData.categoriesOrder) && cloudData.categoriesOrder.length > 0) {
            const hasOldGames = cloudData.categoriesOrder.some((c: any) => c.id === 'games');
            const targetOrder = hasOldGames ? CATEGORIES_ORDER : cloudData.categoriesOrder;
            const sanitizedOrder = (targetOrder as CategoryOrderItem[])
              .filter((c: any) => !['app_dev', 'promotion', 'design', 'ads'].includes(c.id))
              .map(c => {
                if (c.id === 'phone_maintenance' || c.id === 'phone_software') {
                  return { ...c, hasSub: false, subs: undefined };
                }
                return c;
              });
            const finalOrder = [...sanitizedOrder];
            if (!finalOrder.some(c => c.id === 'phone_maintenance')) {
              const pm = CATEGORIES_ORDER.find(c => c.id === 'phone_maintenance');
              if (pm) finalOrder.unshift(pm);
            }
            if (!finalOrder.some(c => c.id === 'phone_software')) {
              const ps = CATEGORIES_ORDER.find(c => c.id === 'phone_software');
              if (ps) {
                const pmIdx = finalOrder.findIndex(c => c.id === 'phone_maintenance');
                finalOrder.splice(pmIdx + 1, 0, ps);
              }
            }
            if (!finalOrder.some(c => c.id === 'icloud')) {
              const ic = CATEGORIES_ORDER.find(c => c.id === 'icloud');
              if (ic) {
                const psIdx = finalOrder.findIndex(c => c.id === 'phone_software');
                if (psIdx !== -1) {
                  finalOrder.splice(psIdx + 1, 0, ic);
                } else {
                  finalOrder.push(ic);
                }
              }
            }
            setCategoriesOrder(finalOrder);
            localStorage.setItem('bumastore_dyn_categories_order', JSON.stringify(finalOrder));
          }
          if (cloudData.adBanners && Array.isArray(cloudData.adBanners) && cloudData.adBanners.length > 0) {
            const excludedCats = ['app_dev', 'promotion', 'design', 'ads'];
            const filteredBanners = (cloudData.adBanners as AdBanner[]).filter(ad => !cloudDeletedBannerIds.includes(ad.id) && !excludedCats.includes(ad.categoryLink));
            const merged = [...filteredBanners];
            AD_BANNERS.forEach(defaultAd => {
              if (!merged.some(ad => ad.id === defaultAd.id) && !cloudDeletedBannerIds.includes(defaultAd.id) && !excludedCats.includes(defaultAd.categoryLink)) {
                merged.push(defaultAd);
              } else {
                // Update properties of existing defaults if they are missing/mismatched (e.g. isMiniCard)
                const existingIdx = merged.findIndex(ad => ad.id === defaultAd.id);
                if (existingIdx !== -1) {
                  merged[existingIdx] = { ...defaultAd, ...merged[existingIdx] };
                }
              }
            });
            setAdBanners(merged);
            localStorage.setItem('bumastore_dyn_banners', JSON.stringify(merged));
          }
          if (cloudData.notifications && Array.isArray(cloudData.notifications)) {
            setNotifications(cloudData.notifications);
            localStorage.setItem('bumastore_dyn_notifs', JSON.stringify(cloudData.notifications));
          }
          if (cloudData.featuredAdProductId !== undefined) {
            setFeaturedAdProductId(cloudData.featuredAdProductId);
            if (cloudData.featuredAdProductId) {
              localStorage.setItem('bumastore_featured_ad_product_id', cloudData.featuredAdProductId);
            } else {
              localStorage.removeItem('bumastore_featured_ad_product_id');
            }
          }
          if (cloudData.investorStores && Array.isArray(cloudData.investorStores)) {
            setInvestorStores(cloudData.investorStores);
            localStorage.setItem('bumastore_dyn_investor_stores', JSON.stringify(cloudData.investorStores));
          }
          if (cloudData.wheelSegments && Array.isArray(cloudData.wheelSegments) && cloudData.wheelSegments.length > 0) {
            setWheelSegments(cloudData.wheelSegments);
            localStorage.setItem('newphone_wheel_segments', JSON.stringify(cloudData.wheelSegments));
          }
          if (cloudData.wheelCodes && Array.isArray(cloudData.wheelCodes)) {
            setWheelCodes(cloudData.wheelCodes);
            localStorage.setItem('newphone_wheel_codes', JSON.stringify(cloudData.wheelCodes));
          }
          if (cloudData.usedWheelCodes && Array.isArray(cloudData.usedWheelCodes)) {
            setUsedWheelCodes(cloudData.usedWheelCodes);
            localStorage.setItem('newphone_used_wheel_codes', JSON.stringify(cloudData.usedWheelCodes));
          }
        }
    } catch (err: any) {
      console.warn('Silent fallback: Could not load store state from cloud db, relying on cached data.', err);
      if (err && (err.code === 'resource-exhausted' || err.message?.includes('quota') || err.message?.includes('Quota'))) {
        setIsDbQuotaExceeded(true);
      }
    } finally {
      if (forceServer) {
        setIsSyncingData(false);
      }
    }
  }, [currentUser?.uid, currentUser?.email]);

  const fetchedStoreConfigUidRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const uidKey = currentUser?.uid || 'anon';
    if (fetchedStoreConfigUidRef.current === uidKey) return;
    fetchedStoreConfigUidRef.current = uidKey;
    syncStoreConfiguration(false);
  }, [currentUser?.uid, syncStoreConfiguration]); // Sync up only if auth user UID shifts

  // Listen to browser online/offline transitions and auto-sync latest prices on reconnect
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let noticeTimer: ReturnType<typeof setTimeout> | undefined;

    const handleOffline = () => {
      wasOfflineRef.current = true;
      setIsOnline(false);
      setJustReconnectedNotice(false);
    };

    const handleOnline = async () => {
      setIsOnline(true);
      const wasOffline = wasOfflineRef.current;
      wasOfflineRef.current = false;
      await syncStoreConfiguration(true);
      if (wasOffline) {
        setJustReconnectedNotice(true);
        if (noticeTimer) clearTimeout(noticeTimer);
        noticeTimer = setTimeout(() => {
          setJustReconnectedNotice(false);
        }, 4000);
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      if (noticeTimer) clearTimeout(noticeTimer);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [syncStoreConfiguration]);

  const productsRef = useRef(products);
  productsRef.current = products;
  const activeStateRef = useRef({ activePage, selectedCategory, selectedSubcategory, activeProductDetail });
  activeStateRef.current = { activePage, selectedCategory, selectedSubcategory, activeProductDetail };

  // Handle mobile physical back button and popstate navigation synchronicity
  useEffect(() => {
    // Initial state registration
    if (!window.history.state) {
      const pageHash = getHashForState(activePage, selectedCategory, selectedSubcategory);
      window.history.replaceState({ page: activePage, category: selectedCategory, subcategory: selectedSubcategory }, '', pageHash);
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state) {
        if (state.productId) {
          const found = productsRef.current.find(p => p.id === state.productId);
          setActiveProductDetailState(found || null);
          navigateTo(state.page || 'category', state.category || null, state.subcategory || null, false);
        } else {
          setActiveProductDetailState(null);
          navigateTo(state.page || 'home', state.category || null, state.subcategory || null, false);
        }
      } else {
        setActiveProductDetailState(null);
        navigateTo('home', null, null, false);
      }
    };

    const handleHardwareBackButton = (e: Event) => {
      const { activePage: curPage, activeProductDetail: curDetail } = activeStateRef.current;
      if (curDetail) {
        setActiveProductDetail(null);
        e.preventDefault();
        return;
      }
      if (curPage !== 'home') {
        goBack();
        e.preventDefault();
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('backbutton', handleHardwareBackButton, false);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('backbutton', handleHardwareBackButton);
    };
  }, []);

  // Safe load and save of cart/orders specific to active user
  useEffect(() => {
    const userSuffix = currentUser?.uid || 'guest';

    // Prevent cross-user contamination:
    // If the active user changed, load that user's cart & orders into state first
    if (lastLoadedUser.current !== userSuffix) {
      try {
        const savedCart = localStorage.getItem(`bumastore_cart_${userSuffix}`);
        const parsedCart = savedCart ? JSON.parse(savedCart) : [];
        setCart(parsedCart);
      } catch {
        setCart([]);
      }

      try {
        const savedOrders = localStorage.getItem(`bumastore_orders_${userSuffix}`);
        const parsedOrders = savedOrders ? JSON.parse(savedOrders) : [];
        setOrders(parsedOrders);
      } catch {
        setOrders([]);
      }

      lastLoadedUser.current = userSuffix;
      return; // Stop here to prevent saving the old state under the new user's keys
    }

    // Otherwise, standard save of cart and orders to user-specific space
    try {
      localStorage.setItem(`bumastore_cart_${userSuffix}`, JSON.stringify(cart));
      localStorage.setItem('bumastore_cart', JSON.stringify(cart)); // Mirror fallback for backward-compatibility
    } catch (e) {
      console.warn('Could not save user cart to localStorage', e);
    }

    try {
      localStorage.setItem(`bumastore_orders_${userSuffix}`, JSON.stringify(orders));
      localStorage.setItem('bumastore_orders', JSON.stringify(orders)); // Mirror fallback for backward-compatibility
    } catch (e) {
      console.warn('Could not save user orders to localStorage', e);
    }
  }, [currentUser, cart, orders]);

  // Handle HashRouter-style deep-linking on boot and hashchange
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (!hash) return;

      // Extract product ID from pattern #/product/:id or from query param ?product=:id in hash
      const productMatch = hash.match(/#\/product\/([^/?]+)/);
      let productId = productMatch ? productMatch[1] : null;

      if (!productId) {
        const queryMatch = hash.match(/[?&]product=([^&]+)/);
        if (queryMatch) {
          productId = queryMatch[1];
        }
      }

      if (productId) {
        const found = productsRef.current.find(p => p.id === productId);
        if (found) {
          setActivePage('category');
          setSelectedCategory(found.category);
          setSelectedSubcategory(found.subcategory || null);
          setActiveProductDetailState(found);
          return;
        }
      }

      // Fallback category matching: #/category/:categoryId
      const categoryMatch = hash.match(/#\/category\/([^/?]+)/);
      if (categoryMatch) {
        const catId = categoryMatch[1];
        // Parse possible subcategory if nested deeper: #/category/:catId/:subId
        const subMatch = hash.match(/#\/category\/[^/]+\/([^/?]+)/);
        const subId = subMatch ? subMatch[1] : getDefaultSubcategory(catId);

        setActivePage('category');
        setSelectedCategory(catId);
        setSelectedSubcategory(subId);
        return;
      }

      if (hash === '#/cart') {
        setActivePage('cart');
        return;
      }
      if (hash === '#/history') {
        setActivePage('history');
        return;
      }
      if (hash === '#/admin') {
        setActivePage('admin');
        return;
      }
      if (hash === '#/profile') {
        setActivePage('profile');
        return;
      }
      if (hash === '#/home' || hash === '#/') {
        setActivePage('home');
        return;
      }
    };

    const timer = setTimeout(handleHashChange, 50);

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      clearTimeout(timer);
    };
  }, []);

  // Utility to complete structural updates to Firebase & Local Storage
  const commitStoreState = async (
    nextProducts: Product[],
    nextBanners: AdBanner[],
    nextNotifications: NotificationItem[],
    nextCategoriesOrder: CategoryOrderItem[] = categoriesOrder,
    nextDeletedProductIds: string[] = deletedProductIds,
    nextDeletedBannerIds: string[] = deletedBannerIds,
    nextInvestorStores: InvestorStore[] = investorStores
  ): Promise<boolean> => {
    // Lock current copies to local cache instantly
    try {
      localStorage.setItem('bumastore_dyn_products', JSON.stringify(nextProducts));
      localStorage.setItem('bumastore_dyn_banners', JSON.stringify(nextBanners));
      localStorage.setItem('bumastore_dyn_notifs', JSON.stringify(nextNotifications));
      localStorage.setItem('bumastore_dyn_categories_order', JSON.stringify(nextCategoriesOrder));
      localStorage.setItem('bumastore_deleted_product_ids', JSON.stringify(nextDeletedProductIds));
      localStorage.setItem('bumastore_deleted_banner_ids', JSON.stringify(nextDeletedBannerIds));
      localStorage.setItem('bumastore_dyn_investor_stores', JSON.stringify(nextInvestorStores));
    } catch (e) {
      console.error(e);
    }

    // Atomic Cloud Firestore sync (if user is admin)
    if (currentUser && isAdminEmail(currentUser?.email)) {
      try {
        const docRef = doc(db, 'globals', 'store');
        // Recursively strip undefined values using JSON stringify/parse
        const payload = JSON.parse(JSON.stringify({
          products: nextProducts,
          adBanners: nextBanners,
          notifications: nextNotifications,
          categoriesOrder: nextCategoriesOrder,
          deletedProductIds: nextDeletedProductIds,
          deletedBannerIds: nextDeletedBannerIds,
          customSubcategoryLabels,
          investorStores: nextInvestorStores,
          lastUpdated: new Date().toISOString(),
          updatedBy: currentUser.email
        }));
        await setDoc(docRef, payload, { merge: true });
        return true;
      } catch (firebaseErr) {
        console.error('Failed pushing store update to Firebase DB:', firebaseErr);
        try {
          handleFirestoreError(firebaseErr, OperationType.WRITE, 'globals/store');
        } catch {}
        return false;
      }
    }
    return true;
  };

  // Instant Page Navigation using cached state (eliminates artificial 450ms skeleton delay)
  const navigateTo = useCallback((page: string, category: string | null = null, subcategory: string | null = null, pushHistory = true) => {
    setActivePage(page);
    setSelectedCategory(category);
    const resolvedSubcategory = (page === 'category' && category && !subcategory)
      ? getDefaultSubcategory(category)
      : subcategory;
    setSelectedSubcategory(resolvedSubcategory);
    setSidebarOpen(false);
    setIsLoading(false);
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (pushHistory) {
      const pageHash = getHashForState(page, category, resolvedSubcategory);
      window.history.pushState({ page, category, subcategory: resolvedSubcategory }, '', pageHash);
    }
  }, []);

  const goBack = useCallback(() => {
    if (window.history.state && window.history.state.page && window.history.state.page !== 'home') {
      window.history.back();
    } else {
      navigateTo('home', null, null, true);
    }
  }, [navigateTo]);

  const triggerLoading = useCallback((duration = 200) => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, duration);
    return () => clearTimeout(timer);
  }, []);

  const setSearch = useCallback((search: string) => {
    setCurrentSearch(search);
  }, []);

  const toggleSidebar = useCallback((open?: boolean) => {
    setSidebarOpen((prev) => (open !== undefined ? open : !prev));
  }, []);

  // Cart Methods
  const addToCart = (product: Product, quantity: number, fields?: Record<string, string>) => {
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex(
        (item) => item.product.id === product.id && 
        JSON.stringify(item.customFields) === JSON.stringify(fields)
      );

      if (existingIdx > -1) {
        const newCart = [...prevCart];
        newCart[existingIdx].quantity += quantity;
        return newCart;
      } else {
        return [...prevCart, { product, quantity, customFields: fields }];
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Place Simulation Order
  const placeOrder = (customerName: string, customerPhone: string, customerEmail?: string): Order => {
    const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const newOrder: Order = {
      id: 'NP-' + Math.floor(100000 + Math.random() * 900000),
      items: [...cart],
      customerName,
      customerPhone,
      customerEmail,
      totalPrice: total,
      status: 'PENDING',
      date: new Date().toISOString()
    };

    // Sync to global Firestore collection
    if (currentUser) {
      try {
        const orderDocRef = doc(db, 'orders', newOrder.id);
        setDoc(orderDocRef, {
          ...newOrder,
          userId: currentUser.uid,
          userEmail: currentUser.email || null
        }).catch((err) => {
          console.warn('Failed to sync order async to global collection:', err);
          if (err && (err.code === 'resource-exhausted' || err?.message?.includes('quota') || err?.message?.includes('Quota'))) {
            setIsDbQuotaExceeded(true);
          }
        });
      } catch (err: any) {
        console.warn('Failed to sync order to global orders collection:', err);
        if (err && (err.code === 'resource-exhausted' || err?.message?.includes('quota') || err?.message?.includes('Quota'))) {
          setIsDbQuotaExceeded(true);
        }
      }
    }

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    navigateTo('history');
    return newOrder;
  };

  // Place custom direct order (for iCloud service or custom direct flows)
  const placeCustomOrder = async (
    items: CartItem[],
    customerName: string,
    customerPhone: string,
    customerEmail?: string
  ): Promise<Order> => {
    const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const newOrder: Order = {
      id: 'NP-' + Math.floor(100000 + Math.random() * 900000),
      items: [...items],
      customerName,
      customerPhone,
      customerEmail,
      totalPrice: total,
      status: 'PENDING',
      date: new Date().toISOString()
    };

    if (currentUser) {
      try {
        const orderDocRef = doc(db, 'orders', newOrder.id);
        await setDoc(orderDocRef, {
          ...newOrder,
          userId: currentUser.uid,
          userEmail: currentUser.email || null
        });
      } catch (err: any) {
        console.warn('Failed to sync custom order async to global collection:', err);
      }
    }

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  // Admin mutation operations with automatic synchronization
  const updateSubcategoryLabel = async (key: string, label: string): Promise<boolean> => {
    const nextLabels = { ...customSubcategoryLabels, [key]: label };
    setCustomSubcategoryLabels(nextLabels);
    localStorage.setItem('bumastore_custom_subcategory_labels', JSON.stringify(nextLabels));
    
    if (currentUser && isAdminEmail(currentUser?.email)) {
      try {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, { customSubcategoryLabels: nextLabels }, { merge: true });
      } catch (e) {
        console.error(e);
      }
    }
    return true;
  };

  const updateCategoriesOrder = async (newOrder: CategoryOrderItem[]): Promise<boolean> => {
    setCategoriesOrder(newOrder);
    localStorage.setItem('bumastore_dyn_categories_order', JSON.stringify(newOrder));
    return await commitStoreState(products, adBanners, notifications, newOrder);
  };

  const updateProductPrice = async (productId: string, newPrice: number): Promise<boolean> => {
    const updated = products.map((prod) =>
      prod.id === productId ? { ...prod, price: newPrice } : prod
    );
    setProducts(updated);
    return await commitStoreState(updated, adBanners, notifications);
  };

  const updateProduct = async (productId: string, updatedFields: Partial<Product>): Promise<boolean> => {
    const updated = products.map((prod) =>
      prod.id === productId ? autoCorrectProductSubcategory({ ...prod, ...updatedFields }) : prod
    );
    setProducts(updated);
    return await commitStoreState(updated, adBanners, notifications);
  };

  const addProduct = async (product: Product): Promise<boolean> => {
    const corrected = autoCorrectProductSubcategory(product);
    const updated = [corrected, ...products];
    setProducts(updated);
    return await commitStoreState(updated, adBanners, notifications);
  };

  const deleteProduct = async (productId: string): Promise<boolean> => {
    const updated = products.filter((prod) => prod.id !== productId);
    const nextDeleted = [...deletedProductIds, productId];
    setDeletedProductIds(nextDeleted);
    setProducts(updated);
    return await commitStoreState(updated, adBanners, notifications, categoriesOrder, nextDeleted, deletedBannerIds);
  };

  const applyDiscount = async (
    productId: string, 
    discount: { originalPrice: number; price: number; discountPercent?: number; discountBadge?: string }
  ): Promise<boolean> => {
    const origPrice = Number(discount.originalPrice);
    const newPrice = Number(discount.price);
    const pct = discount.discountPercent ?? (origPrice > 0 ? Math.round(((origPrice - newPrice) / origPrice) * 100) : 0);
    const badge = discount.discountBadge || `خصم ${pct}% 🔥`;

    const updated = products.map((prod) => {
      if (prod.id === productId) {
        return autoCorrectProductSubcategory({
          ...prod,
          originalPrice: origPrice,
          price: newPrice,
          discountPercent: pct,
          hasDiscount: true,
          discountBadge: badge
        });
      }
      return prod;
    });

    setProducts(updated);
    return await commitStoreState(updated, adBanners, notifications);
  };

  const removeDiscount = async (productId: string): Promise<boolean> => {
    const updated = products.map((prod) => {
      if (prod.id === productId) {
        const fallbackPrice = (prod.originalPrice && prod.originalPrice > 0) ? prod.originalPrice : prod.price;
        const copy = { ...prod, price: fallbackPrice, hasDiscount: false };
        delete copy.originalPrice;
        delete copy.discountPercent;
        delete copy.discountBadge;
        return autoCorrectProductSubcategory(copy);
      }
      return prod;
    });

    setProducts(updated);
    return await commitStoreState(updated, adBanners, notifications);
  };

  const updateBanner = async (bannerId: string, updatedFields: Partial<AdBanner>): Promise<boolean> => {
    const updated = adBanners.map((ad) =>
      ad.id === bannerId ? { ...ad, ...updatedFields } : ad
    );
    setAdBanners(updated);
    return await commitStoreState(products, updated, notifications, categoriesOrder, deletedProductIds, deletedBannerIds);
  };

  const addBanner = async (banner: AdBanner): Promise<boolean> => {
    const updated = [...adBanners, banner];
    setAdBanners(updated);
    return await commitStoreState(products, updated, notifications, categoriesOrder, deletedProductIds, deletedBannerIds);
  };

  const deleteBanner = async (bannerId: string): Promise<boolean> => {
    const updated = adBanners.filter((ad) => ad.id !== bannerId);
    const nextDeleted = [...deletedBannerIds, bannerId];
    setDeletedBannerIds(nextDeleted);
    setAdBanners(updated);
    return await commitStoreState(products, updated, notifications, categoriesOrder, deletedProductIds, nextDeleted);
  };

  const addNotification = async (notif: NotificationItem): Promise<boolean> => {
    const enrichedNotif: NotificationItem = {
      ...notif,
      createdAt: notif.createdAt || new Date().toISOString(),
    };
    const updated = [enrichedNotif, ...notifications];
    setNotifications(updated);
    return await commitStoreState(products, adBanners, updated, categoriesOrder, deletedProductIds, deletedBannerIds);
  };

  const deleteNotification = async (id: string): Promise<boolean> => {
    const updated = notifications.filter((notif) => notif.id !== id);
    setNotifications(updated);
    return await commitStoreState(products, adBanners, updated, categoriesOrder, deletedProductIds, deletedBannerIds);
  };

  const resetStoreToDefault = async (): Promise<boolean> => {
    setProducts(PRODUCTS);
    setAdBanners(AD_BANNERS);
    setNotifications(DEFAULT_NOTIFICATIONS);
    setCategoriesOrder(CATEGORIES_ORDER);
    setDeletedProductIds([]);
    setDeletedBannerIds([]);
    
    localStorage.removeItem('bumastore_dyn_products');
    localStorage.removeItem('bumastore_dyn_banners');
    localStorage.removeItem('bumastore_dyn_notifs');
    localStorage.removeItem('bumastore_dyn_categories_order');
    localStorage.removeItem('bumastore_deleted_product_ids');
    localStorage.removeItem('bumastore_deleted_banner_ids');

    if (currentUser && isAdminEmail(currentUser?.email)) {
       try {
         const docRef = doc(db, 'globals', 'store');
         const payload = JSON.parse(JSON.stringify({
           products: PRODUCTS,
           adBanners: AD_BANNERS,
           notifications: DEFAULT_NOTIFICATIONS,
           categoriesOrder: CATEGORIES_ORDER,
           deletedProductIds: [],
           deletedBannerIds: [],
           lastUpdated: new Date().toISOString(),
           updatedBy: currentUser.email
         }));
         await setDoc(docRef, payload);
       } catch (err) {
         console.error(err);
       }
     }
    return true;
  };

  const updateFooterConfig = async (config: FooterConfig): Promise<boolean> => {
    setFooterConfig(config);
    localStorage.setItem('bumastore_footer_config', JSON.stringify(config));
    
    if (currentUser && isAdminEmail(currentUser?.email)) {
      try {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, {
          footerConfig: config,
          lastUpdated: new Date().toISOString(),
          updatedBy: currentUser.email
        }, { merge: true });
        return true;
      } catch (err) {
        console.error('Failed to sync footer config ', err);
        return false;
      }
    }
    return true;
  };

  const updateFeaturedAdProductId = async (id: string | null): Promise<boolean> => {
    setFeaturedAdProductId(id);
    if (id) {
      localStorage.setItem('bumastore_featured_ad_product_id', id);
    } else {
      localStorage.removeItem('bumastore_featured_ad_product_id');
    }

    if (currentUser && isAdminEmail(currentUser?.email)) {
      try {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, {
          featuredAdProductId: id,
          lastUpdated: new Date().toISOString(),
          updatedBy: currentUser.email
        }, { merge: true });
        return true;
      } catch (err) {
        console.error('Failed to sync featuredAdProductId ', err);
        return false;
      }
    }
    return true;
  };

  const updateOrderStatus = async (orderId: string, status: 'PENDING' | 'PROCESSING' | 'CHARGING' | 'COMPLETED' | 'FAILED'): Promise<boolean> => {
    // Update local state state
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );

    if (currentUser && isAdminEmail(currentUser?.email)) {
      try {
        const orderDocRef = doc(db, 'orders', orderId);
        await setDoc(orderDocRef, { status }, { merge: true });
        return true;
      } catch (err) {
        console.error('Failed to sync order status to Firestore:', err);
        try {
          handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
        } catch {}
        return false;
      }
    }
    return true;
  };

  const deleteOrder = async (orderId: string): Promise<boolean> => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));

    if (currentUser && isAdminEmail(currentUser?.email)) {
      try {
        const orderDocRef = doc(db, 'orders', orderId);
        await deleteDoc(orderDocRef);
        return true;
      } catch (err) {
        console.error('Failed to delete order from Firestore:', err);
        try {
          handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
        } catch {}
        return false;
      }
    }
    return true;
  };

  const clearProducts = async (): Promise<boolean> => {
    setProducts([]);
    setDeletedProductIds([]);
    localStorage.removeItem('bumastore_dyn_products');
    localStorage.setItem('bumastore_deleted_product_ids', JSON.stringify([]));

    if (currentUser && isAdminEmail(currentUser?.email)) {
      try {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, {
          products: [],
          deletedProductIds: [],
          lastUpdated: new Date().toISOString(),
          updatedBy: currentUser.email
        }, { merge: true });
        return true;
      } catch (err) {
        console.error('Failed to clear products', err);
        return false;
      }
    }
    return true;
  };

  const addInvestorStore = async (store: InvestorStore): Promise<boolean> => {
    const updated = [store, ...investorStores];
    setInvestorStores(updated);
    return await commitStoreState(products, adBanners, notifications, categoriesOrder, deletedProductIds, deletedBannerIds, updated);
  };

  const updateInvestorStore = async (storeId: string, updatedFields: Partial<InvestorStore>): Promise<boolean> => {
    const updated = investorStores.map((store) =>
      store.id === storeId ? { ...store, ...updatedFields } : store
    );
    setInvestorStores(updated);
    return await commitStoreState(products, adBanners, notifications, categoriesOrder, deletedProductIds, deletedBannerIds, updated);
  };

  const deleteInvestorStore = async (storeId: string): Promise<boolean> => {
    const updated = investorStores.filter((store) => store.id !== storeId);
    setInvestorStores(updated);
    return await commitStoreState(products, adBanners, notifications, categoriesOrder, deletedProductIds, deletedBannerIds, updated);
  };

  // Lucky wheel actions
  const updateWheelSegments = async (newSegments: WheelSegment[]): Promise<boolean> => {
    setWheelSegments(newSegments);
    try {
      localStorage.setItem('newphone_wheel_segments', JSON.stringify(newSegments));
      if (currentUser && isAdminEmail(currentUser?.email)) {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, { wheelSegments: newSegments, lastUpdated: new Date().toISOString() }, { merge: true });
      }
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const addWheelSegment = async (segment: Omit<WheelSegment, 'id'>): Promise<boolean> => {
    const nextId = wheelSegments.length > 0 ? Math.max(...wheelSegments.map(s => s.id)) + 1 : 0;
    const newSeg: WheelSegment = { ...segment, id: nextId };
    const updated = [...wheelSegments, newSeg];
    return await updateWheelSegments(updated);
  };

  const editWheelSegment = async (id: number, segmentUpdate: Partial<WheelSegment>): Promise<boolean> => {
    const updated = wheelSegments.map(s => s.id === id ? { ...s, ...segmentUpdate } : s);
    return await updateWheelSegments(updated);
  };

  const deleteWheelSegment = async (id: number): Promise<boolean> => {
    if (wheelSegments.length <= 2) {
      return false; // Wheel requires at least 2 segments to spin correctly
    }
    const updated = wheelSegments.filter(s => s.id !== id);
    return await updateWheelSegments(updated);
  };

  const addWheelCode = async (codeStr: string, note?: string, targetSegmentId?: number): Promise<{ success: boolean; message: string }> => {
    const clean = codeStr.trim().toUpperCase();
    if (!clean) {
      return { success: false, message: 'يرجى إدخال الكود أولاً' };
    }
    if (clean === 'HMD123') {
      return { success: false, message: 'الكود HMD123 محجوز دائماً للمود التجريبي' };
    }
    if (wheelCodes.some(c => c.code.toUpperCase() === clean)) {
      return { success: false, message: 'هذا الكود موجود مسبقاً وجاهز للاستخدام!' };
    }
    const newCodeItem: WheelCodeItem = {
      id: 'code-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      code: clean,
      note: note?.trim() || undefined,
      targetSegmentId: targetSegmentId !== undefined && targetSegmentId >= 0 ? targetSegmentId : undefined,
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.email || 'admin'
    };
    const updated = [newCodeItem, ...wheelCodes];
    setWheelCodes(updated);
    try {
      localStorage.setItem('newphone_wheel_codes', JSON.stringify(updated));
      if (currentUser && isAdminEmail(currentUser?.email)) {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, { wheelCodes: updated, lastUpdated: new Date().toISOString() }, { merge: true });
      }
      return { success: true, message: `تمت إضافة الكود "${clean}" بنجاح!` };
    } catch {
      return { success: true, message: `تم حفظ الكود "${clean}" محلياً!` };
    }
  };

  const deleteWheelCode = async (id: string): Promise<boolean> => {
    const updated = wheelCodes.filter(c => c.id !== id);
    setWheelCodes(updated);
    try {
      localStorage.setItem('newphone_wheel_codes', JSON.stringify(updated));
      if (currentUser && isAdminEmail(currentUser?.email)) {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, { wheelCodes: updated, lastUpdated: new Date().toISOString() }, { merge: true });
      }
      return true;
    } catch {
      return true;
    }
  };

  const useWheelCode = (codeStr: string): { success: boolean; message?: string; targetSegmentIndex: number; segment: WheelSegment } => {
    const clean = codeStr.trim().toUpperCase();

    // 1. Permanent Demo Mode: HMD123 (Lands strictly on hard luck)
    if (clean === 'HMD123') {
      let hardLuckIdx = wheelSegments.findIndex(s => s.isHardLuck);
      if (hardLuckIdx === -1) hardLuckIdx = 0;
      const targetSeg = wheelSegments[hardLuckIdx] || wheelSegments[0];

      const usedItem: UsedWheelCodeItem = {
        id: 'used-demo-' + Date.now(),
        code: 'HMD123',
        usedAt: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
        resultLabel: targetSeg.label,
        resultIcon: targetSeg.icon,
        note: 'المود التجريبي (دائم)',
        isDemo: true
      };
      const updatedUsed = [usedItem, ...usedWheelCodes.slice(0, 29)];
      setUsedWheelCodes(updatedUsed);
      try {
        localStorage.setItem('newphone_used_wheel_codes', JSON.stringify(updatedUsed));
      } catch {}

      return {
        success: true,
        targetSegmentIndex: hardLuckIdx,
        segment: targetSeg
      };
    }

    // 2. Check if single-use code has already been used
    if (usedWheelCodes.some(u => !u.isDemo && u.code.toUpperCase() === clean)) {
      return {
        success: false,
        message: '⚠️ هذا الكود تم استخدامه مسبقاً! كل كود صيانة مخصص لمرة واحدة فقط.',
        targetSegmentIndex: 0,
        segment: wheelSegments[0]
      };
    }

    // 3. Find in active single-use codes
    const foundCodeIdx = wheelCodes.findIndex(c => c.code.toUpperCase() === clean);
    if (foundCodeIdx === -1) {
      return {
        success: false,
        message: '⚠️ كود السحب غير صحيح أو غير مفعّل. تأكد من إدخال الكود المطبوع على وصل الصيانة بدقة.',
        targetSegmentIndex: 0,
        segment: wheelSegments[0]
      };
    }

    const matchedCode = wheelCodes[foundCodeIdx];
    let chosenSegmentIndex = 0;

    if (matchedCode.targetSegmentId !== undefined && matchedCode.targetSegmentId >= 0) {
      const idx = wheelSegments.findIndex(s => s.id === matchedCode.targetSegmentId);
      chosenSegmentIndex = idx !== -1 ? idx : 0;
    } else {
      // Pick random winning segment if available
      const winSegments = wheelSegments.map((s, idx) => ({ ...s, originalIdx: idx })).filter(s => !s.isHardLuck);
      if (winSegments.length > 0) {
        const rand = winSegments[Math.floor(Math.random() * winSegments.length)];
        chosenSegmentIndex = rand.originalIdx;
      } else {
        chosenSegmentIndex = Math.floor(Math.random() * wheelSegments.length);
      }
    }

    const wonSegment = wheelSegments[chosenSegmentIndex] || wheelSegments[0];

    // Remove from active codes and record in used codes
    const nextActiveCodes = wheelCodes.filter((_, idx) => idx !== foundCodeIdx);
    const newUsedItem: UsedWheelCodeItem = {
      id: 'used-' + Date.now(),
      code: clean,
      usedAt: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
      resultLabel: wonSegment.label,
      resultIcon: wonSegment.icon,
      note: matchedCode.note || 'زبون مركز صيانة نيو فون',
      isDemo: false
    };
    const nextUsedCodes = [newUsedItem, ...usedWheelCodes.slice(0, 49)];

    setWheelCodes(nextActiveCodes);
    setUsedWheelCodes(nextUsedCodes);

    try {
      localStorage.setItem('newphone_wheel_codes', JSON.stringify(nextActiveCodes));
      localStorage.setItem('newphone_used_wheel_codes', JSON.stringify(nextUsedCodes));
      if (currentUser && isAdminEmail(currentUser?.email)) {
        const docRef = doc(db, 'globals', 'store');
        setDoc(docRef, { wheelCodes: nextActiveCodes, usedWheelCodes: nextUsedCodes, lastUpdated: new Date().toISOString() }, { merge: true });
      }
    } catch (e) {
      console.error(e);
    }

    return {
      success: true,
      targetSegmentIndex: chosenSegmentIndex,
      segment: wonSegment
    };
  };

  const clearUsedWheelCodes = async (): Promise<boolean> => {
    setUsedWheelCodes([]);
    try {
      localStorage.setItem('newphone_used_wheel_codes', JSON.stringify([]));
      if (currentUser && isAdminEmail(currentUser?.email)) {
        const docRef = doc(db, 'globals', 'store');
        await setDoc(docRef, { usedWheelCodes: [], lastUpdated: new Date().toISOString() }, { merge: true });
      }
      return true;
    } catch {
      return true;
    }
  };

  const contextValue = useMemo(
    () => ({
      activePage,
      selectedCategory,
      selectedSubcategory,
      currentSearch,
      cart,
      orders,
      activeProductDetail,
      sidebarOpen,
      isLoading,
      isDbQuotaExceeded,
      isOnline,
      isSyncingData,
      justReconnectedNotice,
      products,
      adBanners,
      notifications,
      categoriesOrder,
      navigateTo,
      goBack,
      setSearch,
      toggleSidebar,
      isAiChatOpen,
      setIsAiChatOpen,
      toggleAiChat,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      placeOrder,
      placeCustomOrder,
      setActiveProductDetail,
      triggerLoading,
      customSubcategoryLabels,
      updateSubcategoryLabel,
      updateCategoriesOrder,
      updateProductPrice,
      updateProduct,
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
      footerConfig,
      updateFooterConfig,
      featuredAdProductId,
      updateFeaturedAdProductId,
      clearProducts,
      updateOrderStatus,
      deleteOrder,
      investorStores,
      selectedStoreId,
      setSelectedStoreId,
      addInvestorStore,
      updateInvestorStore,
      deleteInvestorStore,
      wheelSegments,
      wheelCodes,
      usedWheelCodes,
      updateWheelSegments,
      addWheelSegment,
      editWheelSegment,
      deleteWheelSegment,
      addWheelCode,
      deleteWheelCode,
      useWheelCode,
      clearUsedWheelCodes,
    }),
    [
      activePage,
      selectedCategory,
      selectedSubcategory,
      currentSearch,
      cart,
      orders,
      activeProductDetail,
      sidebarOpen,
      isLoading,
      isDbQuotaExceeded,
      isOnline,
      isSyncingData,
      justReconnectedNotice,
      products,
      adBanners,
      notifications,
      categoriesOrder,
      navigateTo,
      goBack,
      setSearch,
      toggleSidebar,
      isAiChatOpen,
      toggleAiChat,
      triggerLoading,
      customSubcategoryLabels,
      footerConfig,
      featuredAdProductId,
      investorStores,
      selectedStoreId,
      wheelSegments,
      wheelCodes,
      usedWheelCodes,
    ]
  );

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
