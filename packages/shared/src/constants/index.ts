// Shared constants for Srimaccafes platform

// Brand Constants
export const BRAND = {
  NAME: 'Srimaccafes',
  TAGLINE: 'Sip. Bite. Enjoy.',
  DOMAIN: 'srimaccafes.in',
  DEFAULT_LOCALE: 'en' as const,
  SUPPORTED_LOCALES: ['en', 'ta'] as const,
} as const;

// Product Constants
export const PRODUCT = {
  DEFAULT_SHELF_LIFE_DAYS: 30,
  MIN_ORDER_QUANTITY: 100,
  SMALL_ORDER_THRESHOLD: 100,
  DEFAULT_SMALL_ORDER_SURCHARGE: 5000, // ₹50 in paise
} as const;

// Variant Specifications
export const VARIANT_SPECS = {
  SMALL: {
    capacityMl: 120,
    heightMm: 80,
    topDiameterMm: 70,
    bottomDiameterMm: 50,
    weightG: 25,
  },
  MEDIUM: {
    capacityMl: 200,
    heightMm: 100,
    topDiameterMm: 85,
    bottomDiameterMm: 60,
    weightG: 35,
  },
  LARGE: {
    capacityMl: 350,
    heightMm: 130,
    topDiameterMm: 100,
    bottomDiameterMm: 70,
    weightG: 50,
  },
} as const;

// Order Constants
export const ORDER = {
  STATUS_TRANSITIONS: {
    PLACED: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['LOGO_APPROVAL_PENDING', 'PRODUCTION', 'CANCELLED'],
    LOGO_APPROVAL_PENDING: ['LOGO_APPROVED', 'LOGO_REJECTED', 'CANCELLED'],
    LOGO_APPROVED: ['PRODUCTION'],
    LOGO_REJECTED: ['LOGO_APPROVAL_PENDING', 'CANCELLED'],
    PRODUCTION: ['PACKING'],
    PACKING: ['SHIPPED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
  } as const,
  PAYMENT_METHODS: ['RAZORPAY', 'COD'] as const,
} as const;

// Pagination Constants
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

// File Upload Constants
export const FILE_UPLOAD = {
  MAX_SIZE_MB: 10,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  ALLOWED_PDF_TYPES: ['application/pdf'],
  ALLOWED_AI_TYPES: ['application/postscript'],
  LOGO_ARTWORK_MAX_SIZE_MB: 10,
  UNBOXING_VIDEO_MAX_SIZE_MB: 50,
} as const;

// Cache TTL Constants (in seconds)
export const CACHE_TTL = {
  SHORT: 300, // 5 minutes
  MEDIUM: 1800, // 30 minutes
  LONG: 3600, // 1 hour
  DAY: 86400, // 24 hours
  WEEK: 604800, // 7 days
} as const;

// Rate Limiting Constants
export const RATE_LIMIT = {
  OTP_ATTEMPTS: 5,
  OTP_WINDOW_MINUTES: 15,
  LOGIN_ATTEMPTS: 5,
  LOGIN_WINDOW_MINUTES: 15,
  ENQUIRY_SUBMISSIONS: 3,
  ENQUIRY_WINDOW_HOURS: 24,
  REVIEW_SUBMISSIONS: 5,
  REVIEW_WINDOW_HOURS: 24,
} as const;

// Shipping Constants
export const SHIPPING = {
  FREE_SHIPPING_THRESHOLD: 0, // Free for all online payments
  COD_BASE_CHARGE: 50, // ₹50 in paise (5000)
  COD_ADDITIONAL_CHARGE_PER_KM: 10, // ₹10 per km
} as const;

// Currency Constants
export const CURRENCY = {
  CODE: 'INR',
  SYMBOL: '₹',
  DECIMAL_PLACES: 2,
  PAISE_PER_RUPEE: 100,
} as const;

// Validation Constants
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  PHONE_MIN_LENGTH: 10,
  PHONE_MAX_LENGTH: 15,
  PINCODE_LENGTH: 6,
  GSTIN_LENGTH: 15,
} as const;

// Session Constants
export const SESSION = {
  COOKIE_NAME: 'srimaccafes_session',
  MAX_AGE_DAYS: 30,
  GUEST_CART_EXPIRY_HOURS: 24,
} as const;

// Notification Constants
export const NOTIFICATION = {
  TEMPLATES: {
    ORDER_CONFIRMED: 'order_confirmed',
    LOGO_APPROVED: 'logo_approved',
    LOGO_REJECTED: 'logo_rejected',
    ORDER_STATUS_UPDATE: 'order_status_update',
    B2B_CREDENTIALS: 'b2b_credentials',
    REPLACEMENT_APPROVED: 'replacement_approved',
    REPLACEMENT_REJECTED: 'replacement_rejected',
  } as const,
  CHANNELS: ['EMAIL', 'IN_APP', 'WHATSAPP'] as const,
} as const;

// Admin Constants
export const ADMIN = {
  DEFAULT_ROLES: ['SUPER_ADMIN', 'ORDER_MANAGER', 'LOGO_REVIEWER', 'CONTENT_MANAGER'] as const,
  PERMISSIONS: {
    SUPER_ADMIN: ['*'],
    ORDER_MANAGER: ['orders.*', 'enquiries.*', 'customers.view'],
    LOGO_REVIEWER: ['logo.*'],
    CONTENT_MANAGER: ['cms.*', 'reviews.*'],
  } as const,
} as const;