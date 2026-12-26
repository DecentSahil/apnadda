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
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: Role;
  active: boolean;
}

export interface Address {
  id?: string;
  userId?: string;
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
  id: string;
  sellerUserId: string;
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
  id: string;
  name: string;
  description?: string;
  iconUrl?: string;
}

export interface ProductVariant {
  id: string;
  canonicalProductId?: string;
  label: string;
  unit: string;
  packageSize: number;
  barcode?: string;
  imageUrl?: string;
  active?: boolean;
}

export interface CanonicalProduct {
  id: string;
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
  bestPriceListingId?: string;
  bestPriceVariantId?: string;
  bestPriceShopId?: string;
  bestPriceShopName?: string;
  nearestDistanceKm?: number;
  inStock: boolean;
  variants?: ProductVariant[];
}

export interface ProductOffer {
  listingId: string;
  variantId?: string;
  variantLabel?: string;
  shopId: string;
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
  selectedVariantId?: string;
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
  id: string;
  listingId: string;
  canonicalProductId: string;
  variantId?: string;
  variantLabel?: string;
  productName: string;
  brand: string;
  unit: string;
  packageSize: number;
  imageUrl?: string;
  shopId: string;
  shopName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  availableStock: number;
  inStock: boolean;
}

export interface CartSellerGroup {
  shopId: string;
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
  customerUserId: string;
  sellerGroups: CartSellerGroup[];
  totalItemCount: number;
  totalItemsPrice: number;
  totalDeliveryFees: number;
  grandTotal: number;
}

export interface OrderItem {
  id: string;
  listingId: string;
  canonicalProductId: string;
  variantId?: string;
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
  id: string;
  orderId: string;
  shopId: string;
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
  id: string;
  orderNumber: string;
  customerUserId: string;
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
  id: string;
  orderId: string;
  transactionReference: string;
  amount: number;
  paymentMethod: 'CASH_ON_DELIVERY' | 'ONLINE_SIMULATED';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  responsePayload?: string;
  simulatedMode: boolean;
  createdAt: string;
}
