import { redisHelpers } from './redis';

interface RateLimitConfig {
  maxRequests: number;
  windowSeconds: number;
  keyPrefix?: string;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const defaultConfig: RateLimitConfig = {
  maxRequests: 10,
  windowSeconds: 60,
  keyPrefix: 'rl',
};

export async function checkRateLimit(
  identifier: string,
  config: Partial<RateLimitConfig> = {},
): Promise<RateLimitResult> {
  const { maxRequests, windowSeconds, keyPrefix } = { ...defaultConfig, ...config };
  const key = `${keyPrefix}:${identifier}`;

  const current = await redisHelpers.incr(key);
  if (current === 1) {
    await redisHelpers.set(key, String(current), windowSeconds);
  }

  const retryAfterSeconds = windowSeconds;

  return {
    allowed: current <= maxRequests,
    remaining: Math.max(0, maxRequests - current),
    retryAfterSeconds,
  };
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return {
    error: 'Too many requests. Please try again later.',
    retryAfter: retryAfterSeconds,
  };
}

export const AUTH_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 5,
  windowSeconds: 900,
  keyPrefix: 'rl:auth',
};

export const OTP_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 3,
  windowSeconds: 300,
  keyPrefix: 'rl:otp',
};

export const CHECKOUT_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 3,
  windowSeconds: 60,
  keyPrefix: 'rl:checkout',
};

export const PASSWORD_RESET_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 3,
  windowSeconds: 900,
  keyPrefix: 'rl:pwdreset',
};
