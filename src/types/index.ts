export interface ProductVariant {
  id: string;
  label: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  price: number | null; // null when isContactForPrice === true
  isContactForPrice?: boolean;
  variants: ProductVariant[];
  imageUrl: string;
  isAvailable: boolean;
  isVisible: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  order: number;
}

export interface CartItem {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface ResolvedCartItem extends CartItem {
  product: Product;
  variant?: ProductVariant;
  unitPrice: number;
  lineTotal: number;
}

export type DeliveryMethod = 'pickup' | 'delivery';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready_or_delivering'
  | 'completed'
  | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  variantId?: string | null;
  variantLabel?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  updatedBy?: string;
  at: string;
}

export interface OrderMessage {
  id: string;
  sender: 'admin' | 'customer';
  senderName: string;
  text: string;
  at: string;
}

export interface Order {
  id: string;
  orderCode: string;
  userId?: string | null;
  customerName: string;
  phone: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  note: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  total: number;
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  messages?: OrderMessage[];
  shopReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShopSettings {
  shopName: string;
  fullName: string;
  slogan: string;
  phone: string;
  address: string;
  openingHours: string; // Empty string until confirmed by owner
  deliverySettings: string; // Empty string until confirmed by owner
  announcement: string;
  logoUrl?: string;
  bannerUrl?: string;
}

export type ReleaseStatus = 'published' | 'preparing';

export interface PlatformReleaseInfo {
  platform: 'android' | 'ios' | 'macos';
  status: ReleaseStatus;
  version: string;
  fileSize?: string;
  releaseDate?: string;
  downloadUrl?: string;
  sha256?: string;
  signatureInfo?: string;
  minOsVersion?: string;
  storeUrl?: string;
  notes?: string;
}

export interface AppReleasesConfig {
  android: PlatformReleaseInfo;
  ios: PlatformReleaseInfo;
  macos: PlatformReleaseInfo;
}

export interface AdminUser {
  uid: string;
  email: string;
  role: 'owner' | 'admin' | 'staff';
  createdAt?: string;
}
