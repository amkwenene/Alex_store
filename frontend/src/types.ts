export type Role = "CUSTOMER" | "ADMIN";

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentProvider = "CARD" | "INSTANT_EFT" | "SNAPSCAN" | "PAYFAST";
export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";
export type ShipmentStatus = "PREPARING" | "SHIPPED" | "IN_TRANSIT" | "DELIVERED" | "RETURNED";
export type Province =
  | "GAUTENG"
  | "WESTERN_CAPE"
  | "KWAZULU_NATAL"
  | "EASTERN_CAPE"
  | "FREE_STATE"
  | "LIMPOPO"
  | "MPUMALANGA"
  | "NORTH_WEST"
  | "NORTHERN_CAPE";

export interface User {
  id: number;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parentId?: number;
  imageUrl?: string;
  productCount: number;
}

export interface ProductCard {
  id: number;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  imageUrl?: string;
  brand?: string;
  ratingAvg: number;
  ratingCount: number;
  categoryName: string;
  categorySlug: string;
  stock: number;
  inStock: boolean;
  lowStock: boolean;
}

export interface ProductDetail extends ProductCard {
  description?: string;
  categoryId: number;
  sku?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  slug: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  availableStock: number;
  inStock: boolean;
}

export interface Cart {
  id: number;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  vatIncluded: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
}

export interface Address {
  id: number;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  province: Province;
  postalCode: string;
  country: string;
  defaultAddress: boolean;
}

export interface AddressInput {
  label: string;
  line1: string;
  line2?: string;
  city: string;
  province: Province;
  postalCode: string;
  country?: string;
  defaultAddress: boolean;
}

export interface WishlistItem {
  id: number;
  productId: number;
  name: string;
  slug: string;
  imageUrl?: string;
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
}

export interface OrderItem {
  id: number;
  productId?: number;
  productName: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Payment {
  id: number;
  provider: PaymentProvider;
  transactionId?: string;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
  paidAt?: string;
}

export interface Shipment {
  id: number;
  carrier: string;
  trackingNumber: string;
  status: ShipmentStatus;
  shippedAt?: string;
  deliveredAt?: string;
}

export interface ShippingSnapshot {
  name: string;
  phone?: string;
  line1: string;
  line2?: string;
  city: string;
  province: Province;
  postalCode: string;
}

export interface OrderSummary {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  placedAt: string;
  itemCount: number;
  previewName?: string;
  previewImage?: string;
}

export interface OrderDetail {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  placedAt: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  vatIncluded: number;
  total: number;
  items: OrderItem[];
  payments: Payment[];
  shipments: Shipment[];
  shipping: ShippingSnapshot;
}

export interface CheckoutResponse {
  order: OrderDetail;
  message: string;
}

export interface PayResponse {
  success: boolean;
  message: string;
  order: OrderDetail;
}

export interface Review {
  id: number;
  customerName: string;
  rating: number;
  title?: string;
  body?: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ReviewSummary {
  average: number;
  count: number;
  distribution: Record<string, number>;
  reviews: PageResponse<Review>;
}

export interface CouponValidation {
  valid: boolean;
  message: string;
  code: string;
  discount: number;
}

export interface InventoryRow {
  productId: number;
  productName: string;
  sku: string;
  categoryId: number;
  categoryName: string;
  quantity: number;
  reservedQuantity: number;
  available: number;
  lowStockThreshold: number;
  lowStock: boolean;
}

export interface Dashboard {
  products: number;
  lowStock: number;
  orders: number;
  pendingOrders: number;
  revenue: number;
  customers: number;
  recentOrders: OrderSummary[];
}

export interface Coupon {
  id: number;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minOrderTotal: number;
  maxUses: number;
  usedCount: number;
  startsAt: string;
  expiresAt: string;
  active: boolean;
}

export interface ProductInput {
  name: string;
  slug?: string;
  description?: string;
  price: number;
  compareAtPrice?: number | null;
  imageUrl?: string;
  brand?: string;
  categoryId: number;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  active: boolean;
}
