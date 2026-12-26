import {
  User,
  Address,
  Shop,
  Category,
  CanonicalProduct,
  ProductVariant,
  ProductSearchHighlight,
  PriceComparisonResult,
  CartSummary,
  Order,
  FulfillmentGroup,
  PaymentTransaction
} from '../types';

const API_BASE = '/api/v1';

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  const refreshToken = localStorage.getItem('apnadda_refresh_token');
  if (!refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!response.ok) return null;
      const json = await response.json().catch(() => ({}));
      const data = json.data as { token?: string; refreshToken?: string } | undefined;
      if (data?.token) {
        localStorage.setItem('apnadda_token', data.token);
        if (data.refreshToken) {
          localStorage.setItem('apnadda_refresh_token', data.refreshToken);
        }
        return data.token;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

const AUTH_NO_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

async function request<T>(endpoint: string, options: RequestInit = {}, isRetry = false): Promise<T> {
  const token = localStorage.getItem('apnadda_token');
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !isRetry && !AUTH_NO_REFRESH_PATHS.some(p => endpoint.startsWith(p))) {
    const newToken = await tryRefreshToken();
    if (newToken) {
      return request<T>(endpoint, options, true);
    }
  }

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && (localStorage.getItem('apnadda_token') || localStorage.getItem('apnadda_refresh_token'))) {
      localStorage.removeItem('apnadda_token');
      localStorage.removeItem('apnadda_refresh_token');
      window.dispatchEvent(new Event('apnadda:unauthorized'));
    }
    throw new ApiError(
      response.status,
      json.message || `Request failed with status ${response.status}`,
      json.data
    );
  }

  return json.data as T;
}

export const api = {
  auth: {
    login: (credentials: { email: string; password: string }) =>
      request<{ token: string; refreshToken: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    register: (userData: { email: string; password: string; fullName: string; phone?: string; role?: string }) =>
      request<{ token: string; refreshToken: string; user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      }),
    refresh: (refreshToken: string) =>
      request<{ token: string; refreshToken: string; user: User }>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      }),
    logout: (refreshToken?: string | null) =>
      request<void>('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: refreshToken || '' }),
      }),
    me: () => request<User>('/auth/me'),
    seedAdmin: () => request<User>('/auth/seed-admin', { method: 'POST' }),
  },

  users: {
    getAddresses: () => request<Address[]>('/users/addresses'),
    addAddress: (addr: Address) =>
      request<Address>('/users/addresses', {
        method: 'POST',
        body: JSON.stringify(addr),
      }),
    setDefaultAddress: (id: string) =>
      request<Address>(`/users/addresses/${id}/default`, { method: 'PATCH' }),
    deleteAddress: (id: string) =>
      request<void>(`/users/addresses/${id}`, { method: 'DELETE' }),
  },

  discovery: {
    search: (params: {
      query?: string;
      category?: string;
      brand?: string;
      lat?: number;
      lng?: number;
      postalCode?: string;
      radiusKm?: number;
      page?: number;
      size?: number;
    }) => {
      const q = new URLSearchParams();
      if (params.query) q.set('query', params.query);
      if (params.category) q.set('category', params.category);
      if (params.brand) q.set('brand', params.brand);
      if (params.lat !== undefined && params.lat !== null) q.set('lat', String(params.lat));
      if (params.lng !== undefined && params.lng !== null) q.set('lng', String(params.lng));
      if (params.postalCode) q.set('postalCode', params.postalCode);
      if (params.radiusKm !== undefined && params.radiusKm !== null) q.set('radiusKm', String(params.radiusKm));
      if (params.page !== undefined) q.set('page', String(params.page));
      if (params.size !== undefined) q.set('size', String(params.size));
      return request<ProductSearchHighlight[]>(`/discovery/search?${q.toString()}`);
    },
    compare: (
      productId: string,
      params: { variantId?: string; lat?: number; lng?: number; postalCode?: string; radiusKm?: number; sortBy?: string }
    ) => {
      const q = new URLSearchParams();
      if (params.variantId) q.set('variantId', String(params.variantId));
      if (params.lat !== undefined && params.lat !== null) q.set('lat', String(params.lat));
      if (params.lng !== undefined && params.lng !== null) q.set('lng', String(params.lng));
      if (params.postalCode) q.set('postalCode', params.postalCode);
      if (params.radiusKm !== undefined && params.radiusKm !== null) q.set('radiusKm', String(params.radiusKm));
      if (params.sortBy) q.set('sortBy', params.sortBy);
      return request<PriceComparisonResult>(`/discovery/compare/${productId}?${q.toString()}`);
    },
    getNearbyShops: (params: { lat?: number; lng?: number; postalCode?: string; radiusKm?: number }) => {
      const q = new URLSearchParams();
      if (params.lat !== undefined && params.lat !== null) q.set('lat', String(params.lat));
      if (params.lng !== undefined && params.lng !== null) q.set('lng', String(params.lng));
      if (params.postalCode) q.set('postalCode', params.postalCode);
      if (params.radiusKm !== undefined && params.radiusKm !== null) q.set('radiusKm', String(params.radiusKm));
      return request<Shop[]>(`/discovery/nearby-shops?${q.toString()}`);
    },
  },

  catalog: {
    getCategories: () => request<Category[]>('/catalog/categories'),
    getBrands: () => request<string[]>('/catalog/brands'),
    getProductById: (id: string) => request<CanonicalProduct>(`/catalog/products/${id}`),
    getProducts: (params: { query?: string; category?: string; page?: number; size?: number }) => {
      const q = new URLSearchParams();
      if (params.query) q.set('query', params.query);
      if (params.category) q.set('category', params.category);
      if (params.page !== undefined) q.set('page', String(params.page));
      if (params.size !== undefined) q.set('size', String(params.size));
      return request<{ content: CanonicalProduct[] }>(`/catalog/products?${q.toString()}`);
    },
    createProduct: (product: Partial<CanonicalProduct>) =>
      request<CanonicalProduct>('/catalog/products', {
        method: 'POST',
        body: JSON.stringify(product),
      }),
    updateProduct: (id: string, product: Partial<CanonicalProduct>) =>
      request<CanonicalProduct>(`/catalog/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(product),
      }),
    addVariant: (productId: string, variant: Partial<ProductVariant>) =>
      request<ProductVariant>(`/catalog/products/${productId}/variants`, {
        method: 'POST',
        body: JSON.stringify(variant),
      }),
    updateVariant: (variantId: string, variant: Partial<ProductVariant>) =>
      request<ProductVariant>(`/catalog/variants/${variantId}`, {
        method: 'PUT',
        body: JSON.stringify(variant),
      }),
    deleteVariant: (variantId: string) =>
      request<void>(`/catalog/variants/${variantId}`, { method: 'DELETE' }),
    uploadImage: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return request<{ imageUrl: string }>('/catalog/images/upload', {
        method: 'POST',
        body: formData,
      });
    },
  },

  seller: {
    getMyShop: () => request<Shop>('/sellers/shop/me'),
    saveMyShop: (shop: Partial<Shop>) =>
      request<Shop>('/sellers/shop', {
        method: 'POST',
        body: JSON.stringify(shop),
      }),
    submitVerification: () =>
      request<Shop>('/sellers/shop/me/submit-verification', { method: 'POST' }),
    getShopById: (id: string) => request<Shop>(`/sellers/shops/${id}`),
    getListings: (shopId: string) => request<any[]>(`/inventory/listings/shop/${shopId}`),
    createListing: (shopId: string, listing: any) =>
      request<any>(`/inventory/listings?shopId=${shopId}`, {
        method: 'POST',
        body: JSON.stringify(listing),
      }),
    updateStock: (listingId: string, stock: number, shopId: string) =>
      request<any>(`/inventory/listings/${listingId}/stock?stock=${stock}&shopId=${shopId}`, {
        method: 'PATCH',
      }),
    getIncomingOrders: (shopId: string) =>
      request<FulfillmentGroup[]>(`/orders/seller/fulfillment-groups?shopId=${shopId}`),
    updateFulfillmentStatus: (groupId: string, status: string, shopId: string) =>
      request<FulfillmentGroup>(
        `/orders/fulfillment-groups/${groupId}/status?status=${status}&shopId=${shopId}`,
        { method: 'PATCH' }
      ),
  },

  cart: {
    get: () => request<CartSummary>('/cart'),
    addItem: (listingId: string, quantity: number = 1) =>
      request<any>(`/cart/items?listingId=${listingId}&quantity=${quantity}`, {
        method: 'POST',
      }),
    updateQuantity: (itemId: string, quantity: number) =>
      request<any>(`/cart/items/${itemId}?quantity=${quantity}`, {
        method: 'PUT',
      }),
    removeItem: (itemId: string) =>
      request<void>(`/cart/items/${itemId}`, { method: 'DELETE' }),
    clear: () => request<void>('/cart/clear', { method: 'DELETE' }),
  },

  orders: {
    checkout: (payload: { addressId: string; paymentMethod: string; notes?: string }) =>
      request<Order>('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getCustomerOrders: () => request<Order[]>('/orders/customer'),
    getOrderById: (id: string) => request<Order>(`/orders/${id}`),
    cancelOrder: (id: string, reason: string) =>
      request<Order>(`/orders/${id}/cancel?reason=${encodeURIComponent(reason)}`, {
        method: 'PATCH',
      }),
    updatePaymentStatus: (id: string, paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED') =>
      request<Order>(`/orders/${id}/payment-status?paymentStatus=${paymentStatus}`, {
        method: 'PATCH',
      }),
  },

  payments: {
    initiate: (orderId: string, amount: number, paymentMethod: 'CASH_ON_DELIVERY' | 'ONLINE_SIMULATED') =>
      request<PaymentTransaction>(
        `/payments/initiate?orderId=${orderId}&amount=${amount}&paymentMethod=${paymentMethod}`,
        { method: 'POST' }
      ),
    confirm: (transactionReference: string, success: boolean = true) =>
      request<PaymentTransaction>(
        `/payments/${encodeURIComponent(transactionReference)}/simulate-confirm?success=${success}`,
        { method: 'POST' }
      ),
    getByOrderId: (orderId: string) =>
      request<PaymentTransaction>(`/payments/order/${orderId}`),
  },

  admin: {
    getOverview: () => request<any>('/admin/overview'),
    getPendingSellers: () => request<Shop[]>('/admin/sellers/pending'),
    getAllSellers: () => request<Shop[]>('/admin/sellers/all'),
    approveSeller: (shopId: string) =>
      request<Shop>(`/admin/sellers/${shopId}/approve`, { method: 'PATCH' }),
    rejectSeller: (shopId: string, reason: string) =>
      request<Shop>(`/admin/sellers/${shopId}/reject?reason=${encodeURIComponent(reason)}`, {
        method: 'PATCH',
      }),
    getAuditLogs: () => request<any[]>('/admin/audit-logs'),
  },
};
