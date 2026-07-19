import { randomBytes } from 'crypto';
import { redis } from './redis';

const RESET_TTL = 3600; // 1 hour
const RESET_RATE_LIMIT = 60; // 1 minute between requests per identifier

/**
 * Create a single-use password-reset token bound to a user, stored in Redis with a TTL.
 * Rate-limited per identifier to prevent abuse. Returns null if rate-limited.
 */
export async function createResetToken(
  userId: string,
  identifier: string
): Promise<string | null> {
  const rateLimitKey = `rl:pwreset:${identifier}`;
  const existing = await redis.get(rateLimitKey);
  if (existing) {
    return null;
  }

  const token = randomBytes(32).toString('hex');
  await redis.setEx(`password-reset:${token}`, RESET_TTL, userId);
  await redis.setEx(rateLimitKey, RESET_RATE_LIMIT, '1');

  return token;
}

/**
 * Validate and consume a password-reset token. Returns the userId or null.
 * The token is deleted on first use to prevent replay.
 */
export async function consumeResetToken(token: string): Promise<string | null> {
  if (!token) return null;
  const key = `password-reset:${token}`;
  const userId = await redis.get(key);
  if (!userId) return null;
  await redis.del(key);
  return userId;
}
