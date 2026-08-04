export type UserRole = 'admin' | 'customer';
export type MemberTier = 'bronze' | 'silver' | 'gold';

export interface User {
  id: string;
  phone: string;
  email: string | null;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  points: number;
  memberTier: MemberTier;
  referralCode: string;
}

export type LoyaltyType = 'earn' | 'redeem';

export interface LoyaltyTransaction {
  id: string;
  points: number;
  type: LoyaltyType;
  note: string | null;
  createdAt: string;
}

export interface TierBenefit {
  tier: MemberTier;
  label: string;
  minPoints: number;
  pointsMultiplier: number;
  freeShipThreshold: number | null;
}

export type WalletTransactionType = 'topup' | 'payment' | 'refund';

export interface WalletTransaction {
  id: string;
  userId: string;
  amount: number;
  type: WalletTransactionType;
  orderId: string | null;
  note: string | null;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  note?: string | null;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  sortOrder: number;
  _count?: { products: number };
}

export type ProductTag = 'none' | 'bestseller' | 'new' | 'spicy' | 'cold';

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  priceDelta: number;
  isDefault: boolean;
}

export interface ProductTopping {
  id: string;
  productId: string;
  name: string;
  price: number;
}

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  categoryId: string;
  category?: Category;
  name: string;
  description: string | null;
  imageUrl: string;
  basePrice: number;
  tag: ProductTag;
  isAvailable: boolean;
  stock: number | null;
  variants: ProductVariant[];
  toppings: ProductTopping[];
  images: ProductImage[];
  ratingAvg?: number;
  ratingCount?: number;
}

export interface Favorite {
  id: string;
  userId: string;
  productId: string;
  product: Product;
}

export interface Driver {
  id: string;
  fullName: string;
  phone: string;
  avatarUrl: string | null;
  rating: number;
  totalDeliveries: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  isActive: boolean;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  product: Product;
  variantName?: string | null;
  toppingNames: string[];
  quantity: number;
  note?: string | null;
}

export type DeliveryMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'ewallet' | 'card' | 'wallet';
export type OrderStatus = 'pending' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  variantName?: string | null;
  toppings?: Array<{ name: string; price: number }> | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  note?: string | null;
}

export interface OrderStatusHistoryEntry {
  id: string;
  status: OrderStatus;
  note?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  code: string;
  userId: string;
  user?: { fullName: string; phone: string };
  address?: Address | null;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  deliveryZone?: DeliveryZone | null;
  driver?: Driver | null;
  total: number;
  note?: string | null;
  items: OrderItem[];
  statusHistory?: OrderStatusHistoryEntry[];
  createdAt: string;
}

export type DiscountType = 'percent' | 'amount';

export interface Voucher {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  value: number;
  minOrderValue: number;
  startAt: string | null;
  endAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
}

export interface UserVoucher {
  id: string;
  voucherId: string;
  voucher: Voucher;
  isUsed: boolean;
}

export type SupportTicketStatus = 'open' | 'resolved';

export interface SupportTicket {
  id: string;
  userId: string;
  user?: { fullName: string; phone: string };
  subject: string;
  message: string;
  status: SupportTicketStatus;
  response: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  user?: { fullName: string; avatarUrl: string | null };
  orderId: string;
  productId: string;
  product?: { name: string };
  rating: number;
  comment: string | null;
  imageUrl: string | null;
  isHidden: boolean;
  createdAt: string;
}

export type NotificationType = 'order' | 'promo' | 'system' | 'reward';

export interface AppNotification {
  id: string;
  userId: string | null;
  title: string;
  body: string;
  type: NotificationType;
  isRead: boolean;
  relatedEntityId: string | null;
  createdAt: string;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  subtitle?: string | null;
  linkTarget?: string | null;
  sortOrder: number;
  isActive: boolean;
}

export type AppConfigMap = Record<string, string>;

export interface DashboardStats {
  revenue: { today: number; week: number; month: number };
  orderCount: number;
  pendingCount: number;
  customerCount: number;
  newCustomersMonth: number;
  topProducts: Array<{ productId: string; name: string; quantitySold: number; revenue: number }>;
}
