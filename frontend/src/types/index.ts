export type Role = 'CUSTOMER' | 'SELLER' | 'ADMIN';

export type SellerStatus = 
  | 'REGISTERED' 
  | 'PROFILE_INCOMPLETE' 
  | 'PENDING_VERIFICATION' 
  | 'APPROVED' 
  | 'ACTIVE' 
  | 'REJECTED' 
  | 'SUSPENDED';

export type OrderStatus = 
  | 'PENDING' 
  | 'CONFIRMED' 
  | 'PROCESSING' 
  | 'SHIPPED' 
  | 'DELIVERED' 
  | 'CANCELLED';

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: Role;
  active: boolean;
}

export interface Address {
  id?: number;
  userId?: number;
  recipientName: string;
  phone: string;
  streetAddress: string;
  locality?: string;
  city: string;
  state: string;
  postalCode: string;
  latitude?: number;
  longitude?: number;
  defaultAddress?: boolean;
}

export interface Shop {
  id: number;
  sellerUserId: number;
  shopName: string;
  description?: string;
  shopCategory: string;
  contactPhone: string;
  contactEmail?: string;
  addressLine: string;
  locality?: string;
  city: string;
  state: string;
  postalCode: string;
  latitude?: number;
  longitude?: number;
  deliveryRadiusKm?: number;
  serviceablePostalCodes?: string[];
  status: SellerStatus;
  rejectionReason?: string;
  minOrderAmount?: number;
  baseDeliveryFee?: number;
  freeDeliveryThreshold?: number;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  openingTime?: string;
  closingTime?: string;
  openToday: boolean;
  distanceKm?: number;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  iconUrl?: string;
}

export interface ProductVariant {
  id: number;
  canonicalProductId?: number;
  label: string;
  unit: string;
  packageSize: number;
  barcode?: string;
  imageUrl?: string;
  active?: boolean;
}

export interface CanonicalProduct {
  id: number;
  name: string;
  brand: string;
  category: string;
  subcategory?: string;
  description?: string;
  unit: string;
  packageSize: number;
  barcode?: string;
  imageUrl?: string;
  variants?: ProductVariant[];
  active: boolean;
}

export interface ProductSearchHighlight {
  product: CanonicalProduct;
  eligibleOffersCount: number;
  lowestPrice?: number;
  bestOfferMrp?: number;
  bestDiscountPercentage?: number;
  lowestTotalCost?: number;
  bestPriceListingId?: number;
  bestPriceVariantId?: number;
  bestPriceShopId?: number;
  bestPriceShopName?: string;
  nearestDistanceKm?: number;
  inStock: boolean;
  variants?: ProductVariant[];
}

export interface ProductOffer {
  listingId: number;
  variantId?: number;
  variantLabel?: string;
  shopId: number;
  shopName: string;
  shopLocality?: string;
  shopCity?: string;
  mrp: number;
  productPrice: number;
  discountPercentage: number;
  availableStock: number;
  inStock: boolean;
  distanceKm?: number;
  deliveryFee: number;
  freeDeliveryApplied: boolean;
  minOrderAmount?: number;
  meetsMinOrder: boolean;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  estimatedTotalCost: number;
  lowestProductPrice: boolean;
  lowestTotalCost: boolean;
  nearestShop: boolean;
  bestOverallOffer: boolean;
}

export interface PriceComparisonResult {
  canonicalProduct: CanonicalProduct;
  selectedVariantId?: number;
  offers: ProductOffer[];
  totalEligibleOffers: number;
  lowestProductPrice?: number;
  lowestEstimatedTotalCost?: number;
  bestPriceOffer?: ProductOffer;
  bestTotalCostOffer?: ProductOffer;
  nearestOffer?: ProductOffer;
  searchLocationInfo?: string;
}

export interface CartItem {
  id: number;
  listingId: number;
  canonicalProductId: number;
  variantId?: number;
  variantLabel?: string;
  productName: string;
  brand: string;
  unit: string;
  packageSize: number;
  imageUrl?: string;
  shopId: number;
  shopName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  availableStock: number;
  inStock: boolean;
}

export interface CartSellerGroup {
  shopId: number;
  shopName: string;
  items: CartItem[];
  groupSubtotal: number;
  deliveryFee: number;
  groupTotal: number;
  minOrderAmount: number;
  meetsMinOrder: boolean;
  baseDeliveryFee?: number;
  freeDeliveryThreshold?: number;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
}

export interface CartSummary {
  customerUserId: number;
  sellerGroups: CartSellerGroup[];
  totalItemCount: number;
  totalItemsPrice: number;
  totalDeliveryFees: number;
  grandTotal: number;
}

export interface OrderItem {
  id: number;
  listingId: number;
  canonicalProductId: number;
  variantId?: number;
  variantLabel?: string;
  productName: string;
  brand: string;
  unit: string;
  packageSize: number;
  imageUrl?: string;
  unitPriceSnapshot: number;
  quantity: number;
  itemSubtotal: number;
}

export interface FulfillmentGroup {
  id: number;
  orderId: number;
  shopId: number;
  shopName: string;
  shopContactPhone?: string;
  fulfillmentType: 'DELIVERY' | 'PICKUP';
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  groupTotal: number;
  items: OrderItem[];
  estimatedDeliveryTime?: string;
  createdAt: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerUserId: number;
  customerName: string;
  customerPhone: string;
  deliveryAddress: Address;
  overallStatus: OrderStatus;
  paymentMethod: 'CASH_ON_DELIVERY' | 'ONLINE_SIMULATED';
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED';
  totalItemsAmount: number;
  totalDeliveryAmount: number;
  grandTotal: number;
  fulfillmentGroups: FulfillmentGroup[];
  cancellationReason?: string;
  createdAt: string;
}

export interface PaymentTransaction {
  id: number;
  orderId: number;
  transactionReference: string;
  amount: number;
  paymentMethod: 'CASH_ON_DELIVERY' | 'ONLINE_SIMULATED';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  responsePayload?: string;
  simulatedMode: boolean;
  createdAt: string;
}
