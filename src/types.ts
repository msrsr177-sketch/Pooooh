/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  type?: string;
  price: number;
  originalPrice?: number; // Pre-discount price (السعر القديم)
  discountPercent?: number; // Discount rate % (نسبة التخفيض)
  hasDiscount?: boolean; // Whether product has an active discount
  discountBadge?: string; // Custom badge label
  currency: string;
  description: string;
  image: string;
  features?: string[];
  requiresFields?: string[];
  isHot?: boolean;
  stock?: number;
  displayStyle?: 'standard' | 'glass' | 'image_only' | 'neon_vip';
  salesIcon?: string;
  storeId?: string; // Links product to an investor store (if undefined, belongs to official store)
}

export interface InvestorStore {
  id: string;
  name: string;
  ownerName: string;
  description: string;
  image: string; // Logo or banner image URL
  whatsapp: string;
  telegram: string;
  createdAt: string;
}

export interface AdBanner {
  id: string;
  title: string;
  description: string;
  buttonText: string;
  image: string;
  categoryLink: string;
  isMiniCard?: boolean;
}

export interface BrandLogo {
  id: string;
  name: string;
  image: string;
  categoryLink: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  badge: string;
  badgeColor: string;
  iconType: 'discount' | 'new' | 'gift';
  productId?: string;
  category?: string;
  time: string;
  createdAt?: string | number;
  code?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  customFields?: Record<string, string>;
}

export interface Order {
  id: string;
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  totalPrice: number;
  status: 'PENDING' | 'PROCESSING' | 'CHARGING' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  date: string;
}

export interface CategoryOrderItem {
  id: string;
  label: string;
  hasSub: boolean;
  subs?: string[];
}

export interface ContactChannel {
  id: string;
  name: string;
  tag: string;
  link: string;
  desc: string;
  actionText: string;
  color?: string;
  icon?: string;
  enabled?: boolean;
}

export interface FooterConfig {
  phone: string;
  email: string;
  address: string;
  copyright: string;
  signature: string;
  quickLinksTitle?: string;
  servicesTitle?: string;
  quickLinksText1?: string;
  quickLinksText2?: string;
  quickLinksText3?: string;
  quickLinksText4?: string;
  quickLinksText5?: string;
  quickLinksText6?: string;
  servicesText1?: string;
  servicesText2?: string;
  servicesText3?: string;
  servicesText4?: string;
  contactTitle?: string;
  contactDesc?: string;
  telegramLink?: string;
  telegramTag?: string;
  telegramDesc?: string;
  telegramActionText?: string;
  whatsappLink?: string;
  whatsappTag?: string;
  whatsappDesc?: string;
  whatsappActionText?: string;
  instagramLink?: string;
  instagramTag?: string;
  instagramDesc?: string;
  instagramActionText?: string;
  phoneLink?: string;
  phoneTag?: string;
  phoneDesc?: string;
  phoneActionText?: string;
  customContactChannels?: ContactChannel[];
  workHoursDesc?: string;
  securityNotice?: string;
  tab1_name?: string;
  tab1_catId?: string;
  tab1_subId?: string;
  tab1_icon?: string;
  tab2_name?: string;
  tab2_catId?: string;
  tab2_subId?: string;
  tab2_icon?: string;
  tab3_name?: string;
  tab3_catId?: string;
  tab3_subId?: string;
  tab3_icon?: string;
  tab4_name?: string;
  tab4_catId?: string;
  tab4_subId?: string;
  tab4_icon?: string;
  tab5_name?: string;
  tab5_catId?: string;
  tab5_subId?: string;
  tab5_icon?: string;
}

export interface WheelSegment {
  id: number;
  label: string;
  icon: string;
  color: string;
  textColor: string;
  isHardLuck?: boolean;
}

export interface WheelCodeItem {
  id: string;
  code: string;
  note?: string;
  targetSegmentId?: number; // optional target segment (-1 for random)
  createdAt: string;
  createdBy?: string;
}

export interface UsedWheelCodeItem {
  id: string;
  code: string;
  usedAt: string;
  resultLabel: string;
  resultIcon?: string;
  note?: string;
  isDemo?: boolean;
}

export interface PersonalOffer {
  id: string;
  title: string;
  description: string;
  discountText?: string;
  discountCode?: string;
  productId?: string;
  category?: string;
  expiresAt?: string;
  createdAt: string;
  createdBy?: string;
  isRead?: boolean;
}

export interface PrivateMessage {
  id: string;
  title: string;
  body: string;
  senderName: string;
  tag?: string;
  isRead: boolean;
  createdAt: string;
}

