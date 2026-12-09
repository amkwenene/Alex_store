import axios from "axios";
import type {
  Address,
  AddressInput,
  AuthResponse,
  Cart,
  Category,
  CheckoutResponse,
  Coupon,
  CouponValidation,
  Dashboard,
  InventoryRow,
  OrderDetail,
  OrderSummary,
  PageResponse,
  PayResponse,
  PaymentProvider,
  ProductCard,
  ProductDetail,
  ProductInput,
  Review,
  ReviewSummary,
  User,
  WishlistItem,
} from "./types";

export const TOKEN_KEY = "alexstore_token";

export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("alexstore:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; fields?: Record<string, string> }
      | undefined;
    if (data?.fields && Object.keys(data.fields).length > 0) {
      return Object.values(data.fields)[0];
    }
    if (data?.message) return data.message;
    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the server. Is the backend running?";
    }
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

export const authApi = {
  register: (payload: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) => api.post<AuthResponse>("/auth/register", payload).then((r) => r.data),
  login: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>("/auth/login", payload).then((r) => r.data),
  me: () => api.get<User>("/auth/me").then((r) => r.data),
};

export const catalogApi = {
  categories: () => api.get<Category[]>("/categories").then((r) => r.data),
  products: (params: {
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    page?: number;
    size?: number;
  }) => api.get<PageResponse<ProductCard>>("/products", { params }).then((r) => r.data),
  product: (slug: string) => api.get<ProductDetail>(`/products/${slug}`).then((r) => r.data),
  reviews: (productId: number, page = 0, size = 5) =>
    api
      .get<ReviewSummary>(`/products/${productId}/reviews`, { params: { page, size } })
      .then((r) => r.data),
  createReview: (productId: number, payload: { rating: number; title?: string; body?: string }) =>
    api.post<Review>(`/products/${productId}/reviews`, payload).then((r) => r.data),
  updateReview: (id: number, payload: { rating: number; title?: string; body?: string }) =>
    api.put<Review>(`/reviews/${id}`, payload).then((r) => r.data),
  deleteReview: (id: number) => api.delete(`/reviews/${id}`),
};

export const cartApi = {
  get: () => api.get<Cart>("/cart").then((r) => r.data),
  add: (productId: number, quantity = 1) =>
    api.post<Cart>("/cart/items", { productId, quantity }).then((r) => r.data),
  update: (itemId: number, quantity: number) =>
    api.patch<Cart>(`/cart/items/${itemId}`, { quantity }).then((r) => r.data),
  remove: (itemId: number) => api.delete<Cart>(`/cart/items/${itemId}`).then((r) => r.data),
  clear: () => api.delete<Cart>("/cart").then((r) => r.data),
};

export const wishlistApi = {
  list: () => api.get<WishlistItem[]>("/wishlist").then((r) => r.data),
  add: (productId: number) => api.post<WishlistItem>(`/wishlist/${productId}`).then((r) => r.data),
  remove: (productId: number) => api.delete(`/wishlist/${productId}`),
};

export const addressApi = {
  list: () => api.get<Address[]>("/addresses").then((r) => r.data),
  create: (payload: AddressInput) => api.post<Address>("/addresses", payload).then((r) => r.data),
  update: (id: number, payload: AddressInput) =>
    api.put<Address>(`/addresses/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/addresses/${id}`),
};

export const orderApi = {
  list: () => api.get<OrderSummary[]>("/orders").then((r) => r.data),
  get: (orderNumber: string) => api.get<OrderDetail>(`/orders/${orderNumber}`).then((r) => r.data),
  checkout: (payload: { addressId: number; couponCode?: string; provider: PaymentProvider }) =>
    api.post<CheckoutResponse>("/orders/checkout", payload).then((r) => r.data),
  pay: (orderNumber: string, success: boolean) =>
    api.post<PayResponse>(`/orders/${orderNumber}/pay`, { success }).then((r) => r.data),
  cancel: (orderNumber: string) =>
    api.post<OrderDetail>(`/orders/${orderNumber}/cancel`).then((r) => r.data),
  validateCoupon: (code: string) =>
    api.post<CouponValidation>("/coupons/validate", { code }).then((r) => r.data),
};

export const adminApi = {
  dashboard: () => api.get<Dashboard>("/admin/dashboard").then((r) => r.data),
  products: (search?: string) =>
    api.get<ProductDetail[]>("/admin/products", { params: { search } }).then((r) => r.data),
  createProduct: (payload: ProductInput) =>
    api.post<ProductDetail>("/admin/products", payload).then((r) => r.data),
  updateProduct: (id: number, payload: ProductInput) =>
    api.put<ProductDetail>(`/admin/products/${id}`, payload).then((r) => r.data),
  createCategory: (payload: {
    name: string;
    slug?: string;
    parentId?: number;
    imageUrl?: string;
    sortOrder: number;
  }) => api.post<Category>("/admin/categories", payload).then((r) => r.data),
  inventory: (params: { category?: string; lowStock?: boolean }) =>
    api.get<InventoryRow[]>("/admin/inventory", { params }).then((r) => r.data),
  updateInventory: (productId: number, payload: { quantity: number; lowStockThreshold: number }) =>
    api.patch<InventoryRow>(`/admin/inventory/${productId}`, payload).then((r) => r.data),
  bulkInventory: (payload: { categoryId: number; mode: "SET" | "ADD"; quantity: number }) =>
    api.patch<InventoryRow[]>("/admin/inventory/bulk", payload).then((r) => r.data),
  orders: () => api.get<OrderSummary[]>("/admin/orders").then((r) => r.data),
  order: (orderNumber: string) =>
    api.get<OrderDetail>(`/admin/orders/${orderNumber}`).then((r) => r.data),
  updateOrderStatus: (orderNumber: string, status: string) =>
    api.patch<OrderDetail>(`/admin/orders/${orderNumber}/status`, { status }).then((r) => r.data),
  createShipment: (orderNumber: string, payload: { carrier: string; trackingNumber: string }) =>
    api
      .post<OrderDetail>(`/admin/orders/${orderNumber}/shipments`, payload)
      .then((r) => r.data),
  updateShipment: (id: number, status: string) =>
    api.patch<OrderDetail>(`/admin/shipments/${id}/status`, { status }).then((r) => r.data),
  coupons: () => api.get<Coupon[]>("/admin/coupons").then((r) => r.data),
  createCoupon: (payload: Omit<Coupon, "id" | "usedCount">) =>
    api.post<Coupon>("/admin/coupons", payload).then((r) => r.data),
  updateCoupon: (id: number, payload: Omit<Coupon, "id" | "usedCount">) =>
    api.put<Coupon>(`/admin/coupons/${id}`, payload).then((r) => r.data),
  deactivateCoupon: (id: number) => api.delete(`/admin/coupons/${id}`),
};
