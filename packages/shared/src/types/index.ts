// Shared types for Srimaccafes platform

// User Types
export type UserType = 'B2C' | 'B2B' | 'ADMIN';
export type AdminRole = 'SUPER_ADMIN' | 'ORDER_MANAGER' | 'LOGO_REVIEWER' | 'CONTENT_MANAGER';

// Product Types
export type ProductCategory = 
  | 'PLAIN' 
  | 'CHOCOLATE' 
  | 'STRAWBERRY' 
  | 'MANGO' 
  | 'ORANGE' 
  | 'CUSTOM_FLAVOUR' 
  | 'LOGO_PRINTED' 
  | 'CUSTOM_FLAVOUR_LOGO';

export type VariantSize = 'SMALL' | 'MEDIUM' | 'LARGE';

// Order Types
export type OrderStatus = 
  | 'PLACED' 
  | 'CONFIRMED' 
  | 'LOGO_APPROVAL_PENDING' 
  | 'LOGO_APPROVED' 
  | 'LOGO_REJECTED' 
  | 'PRODUCTION' 
  | 'PACKING' 
  | 'SHIPPED' 
  | 'DELIVERED' 
  | 'CANCELLED';

export type PaymentMethod = 'RAZORPAY' | 'COD';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

// Other Types
export type ReplacementStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED';
export type EnquiryStatus = 'NEW' | 'CONTACTED' | 'ACCOUNT_CREATED' | 'DECLINED';
export type NotificationChannel = 'EMAIL' | 'IN_APP' | 'WHATSAPP';
export type Locale = 'EN' | 'TA';

// Bilingual Text Type
export interface BilingualText {
  en: string;
  ta: string;
}

// Address Type
export interface Address {
  label?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

// Product Types
export interface Product {
  id: string;
  name: BilingualText;
  slug: string;
  category: ProductCategory;
  description: BilingualText;
  images: string[];
  shelfLifeDays: number;
  active: boolean;
  variants: ProductVariant[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: VariantSize;
  capacityMl: number;
  heightMm: number;
  topDiameterMm: number;
  bottomDiameterMm: number;
  weightG: number;
  pricePaise: number;
  inStock: boolean;
}

// Cart Types
export interface CartItem {
  id: string;
  userId?: string;
  sessionId?: string;
  productId: string;
  variantId: string;
  quantity: number;
  logoArtworkId?: string;
  inkColors: string[];
  createdAt: Date;
}

// Order Types
export interface OrderItem {
  productId: string;
  variantId: string;
  nameSnapshot: string;
  quantity: number;
  unitPricePaise: number;
  logoArtworkId?: string;
  inkColors: string[];
}

export interface OrderStatusEvent {
  status: OrderStatus;
  note?: string;
  changedBy?: string;
  at: Date;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userType: UserType;
  items: OrderItem[];
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  shippingAddress: Address;
  moqApplied: boolean;
  smallOrderSurchargePaise: number;
  subtotalPaise: number;
  shippingPaise: number;
  totalPaise: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  gstInvoiceId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Logo Artwork Types
export interface LogoArtwork {
  id: string;
  orderId?: string;
  userId: string;
  fileUrl: string;
  fileType: string;
  inkColors: string[];
  status: string;
  reviewNote?: string;
  reviewedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Review Types
export interface Review {
  id: string;
  productId: string;
  userId: string;
  orderId: string;
  rating: number;
  comment?: string;
  moderated: boolean;
  hidden: boolean;
  createdAt: Date;
}

// B2B Types
export interface B2BEnquiry {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  businessDetails?: string;
  status: EnquiryStatus;
  handledBy?: string;
  createdUserId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  channel: NotificationChannel;
  template: string;
  payload: any;
  sentAt?: Date;
  createdAt: Date;
}

// Admin Config Types
export interface AdminConfig {
  id: string;
  moqUnits: number;
  smallOrderThresholdUnits: number;
  smallOrderSurchargePaise: number;
  updatedAt: Date;
}

// CMS Types
export interface CMSContent {
  id: string;
  key: string;
  content: BilingualText;
  updatedAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type WithRequired<T, K extends keyof T> = T & { [P in K]-?: T[P] };