/**
 * Environment Variables Configuration Example
 * Copy this file to env.local.ts and fill in your actual values
 * DO NOT commit env.local.ts to version control
 */

export const env = {
  // Database
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/srimaccafes',
  redisUri: process.env.REDIS_URI || 'redis://localhost:6379',

  // Authentication
  jwtSecret: process.env.JWT_SECRET || 'your-jwt-secret-here',
  nextauthUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  nextauthSecret: process.env.NEXTAUTH_SECRET || 'your-nextauth-secret-here',

  // Environment
  nodeEnv: process.env.NODE_ENV || 'development',

  // Cloudinary
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',

  // Public URLs
  publicBaseUrl: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
  publicRazorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
  publicGoogleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',

  // Email Configuration
  emailHost: process.env.EMAIL_HOST || 'smtp.gmail.com',
  emailPort: parseInt(process.env.EMAIL_PORT || '465'),
  emailUser: process.env.EMAIL_USER || '',
  emailPassword: process.env.EMAIL_PASSWORD || '',
  emailFrom: process.env.EMAIL_FROM || '',
  emailAdmin: process.env.EMAIL_ADMIN || '',

  // Razorpay
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',

  // WhatsApp Business API
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
  metaVerifyToken: process.env.META_VERIFY_TOKEN || '',
  metaAppSecret: process.env.META_APP_SECRET || '',
  whatsappCatalogId: process.env.WHATSAPP_CATALOG_ID || '',

  // Meta API
  metaAdmin: process.env.META_ADMIN || '',
  phoneNumberId: process.env.PHONE_NUMBER_ID || '',
  metaBusinessId: process.env.META_BUSINESS_ID || '',

  // Google Auth
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',

  // Admin Credentials (for initial setup)
  adminUserEmail: process.env.ADMIN_USER_EMAIL || '',
  adminUserName: process.env.ADMIN_USER_NAME || '',
  adminUserPass: process.env.ADMIN_USER_PASS || '',
} as const;
