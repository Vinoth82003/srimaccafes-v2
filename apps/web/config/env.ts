/**
 * Environment Variables Configuration
 * This file loads environment variables and provides type-safe access
 */

// Try to load local config first, fall back to process.env.
// Uses fs.existsSync so Turbopack does not flag the missing module at build time.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let localConfig: Record<string, any> = {};
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
  const fs = require('fs') as typeof import('fs');
  const path = require('path') as typeof import('path');
  const localPath = path.resolve(__dirname, 'env.local.js');
  if (fs.existsSync(localPath)) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require(localPath);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    localConfig = (mod.env || mod) as Record<string, any>;
  }
} catch {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Using process.env for configuration');
  }
}

export const env = {
  // Database
  mongodbUri: localConfig.mongodbUri || process.env.MONGODB_URI || 'mongodb://localhost:27017/srimaccafes',
  redisUri: localConfig.redisUri || process.env.REDIS_URI || 'redis://localhost:6379',

  // Authentication
  jwtSecret: localConfig.jwtSecret || process.env.JWT_SECRET || 'your-jwt-secret-here',
  nextauthUrl: localConfig.nextauthUrl || process.env.NEXTAUTH_URL || 'http://localhost:3000',
  nextauthSecret: localConfig.nextauthSecret || process.env.NEXTAUTH_SECRET || 'your-nextauth-secret-here',

  // Environment
  nodeEnv: localConfig.nodeEnv || process.env.NODE_ENV || 'development',

  // Cloudinary
  cloudinaryCloudName: localConfig.cloudinaryCloudName || process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: localConfig.cloudinaryApiKey || process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: localConfig.cloudinaryApiSecret || process.env.CLOUDINARY_API_SECRET || '',

  // Public URLs
  publicBaseUrl: localConfig.publicBaseUrl || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
  publicRazorpayKeyId: localConfig.publicRazorpayKeyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
  publicGoogleClientId: localConfig.publicGoogleClientId || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',

  // Email Configuration
  emailHost: localConfig.emailHost || process.env.EMAIL_HOST || 'smtp.gmail.com',
  emailPort: parseInt(localConfig.emailPort || process.env.EMAIL_PORT || '465'),
  emailUser: localConfig.emailUser || process.env.EMAIL_USER || '',
  emailPassword: localConfig.emailPassword || process.env.EMAIL_PASSWORD || '',
  emailFrom: localConfig.emailFrom || process.env.EMAIL_FROM || '',
  emailAdmin: localConfig.emailAdmin || process.env.EMAIL_ADMIN || '',

  // Razorpay
  razorpayKeyId: localConfig.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: localConfig.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: localConfig.razorpayWebhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || '',

  // WhatsApp Business API
  whatsappPhoneNumberId: localConfig.whatsappPhoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  whatsappAccessToken: localConfig.whatsappAccessToken || process.env.WHATSAPP_ACCESS_TOKEN || '',
  metaVerifyToken: localConfig.metaVerifyToken || process.env.META_VERIFY_TOKEN || '',
  metaAppSecret: localConfig.metaAppSecret || process.env.META_APP_SECRET || '',
  whatsappCatalogId: localConfig.whatsappCatalogId || process.env.WHATSAPP_CATALOG_ID || '',

  // Meta API
  metaAdmin: localConfig.metaAdmin || process.env.META_ADMIN || '',
  phoneNumberId: localConfig.phoneNumberId || process.env.PHONE_NUMBER_ID || '',
  metaBusinessId: localConfig.metaBusinessId || process.env.META_BUSINESS_ID || '',

  // Google Auth
  googleClientId: localConfig.googleClientId || process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: localConfig.googleClientSecret || process.env.GOOGLE_CLIENT_SECRET || '',

  // Shiprocket Shipping
  shiprocketEmail: localConfig.shiprocketEmail || process.env.SHIPROCKET_EMAIL || '',
  shiprocketPassword: localConfig.shiprocketPassword || process.env.SHIPROCKET_PASSWORD || '',
  shiprocketPickupLocation: localConfig.shiprocketPickupLocation || process.env.SHIPROCKET_PICKUP_LOCATION || 'Srimaccafes Warehouse',

  // Admin Credentials (for initial setup)
  adminUserEmail: localConfig.adminUserEmail || process.env.ADMIN_USER_EMAIL || '',
  adminUserName: localConfig.adminUserName || process.env.ADMIN_USER_NAME || '',
  adminUserPass: localConfig.adminUserPass || process.env.ADMIN_USER_PASS || '',
} as const;

// Validate required environment variables
const requiredVars = [
  'mongodbUri',
  'jwtSecret',
  'nextauthSecret',
] as const;

export function validateEnv() {
  const missing = requiredVars.filter(key => !env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

// Only validate in production to avoid blocking development
if (env.nodeEnv === 'production') {
  validateEnv();
}
