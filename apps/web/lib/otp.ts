import { randomBytes } from 'crypto';
import { redis } from './redis';

const OTP_TTL = 300; // 5 minutes
const OTP_RATE_LIMIT = 60; // 1 minute
const OTP_SESSION_TTL = 120; // 2 minutes — window to exchange for a real session

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function generateOtp(identifier: string): Promise<{ code: string; error?: string }> {
  // Check rate limit
  const rateLimitKey = `rl:otp:${identifier}`;
  const existing = await redis.get(rateLimitKey);
  if (existing) {
    return { code: '', error: 'Please wait before requesting another OTP' };
  }

  const code = generateCode();

  // Store OTP with TTL
  const otpKey = `otp:${identifier}`;
  await redis.setEx(otpKey, OTP_TTL, code);

  // Set rate limit
  await redis.setEx(rateLimitKey, OTP_RATE_LIMIT, '1');

  return { code };
}

export async function verifyOtp(identifier: string, code: string): Promise<{ valid: boolean; error?: string }> {
  const otpKey = `otp:${identifier}`;
  const stored = await redis.get(otpKey);

  if (!stored) {
    return { valid: false, error: 'OTP has expired or was not requested' };
  }

  if (stored !== code) {
    return { valid: false, error: 'Invalid OTP code' };
  }

  // Delete OTP after successful verification
  await redis.del(otpKey);

  return { valid: true };
}

/**
 * Mint a single-use, short-lived token that proves a successful OTP verification.
 * The client exchanges this token (not the raw OTP) with NextAuth to establish a session.
 */
export async function createOtpSessionToken(userId: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  await redis.setEx(`otp-session:${token}`, OTP_SESSION_TTL, userId);
  return token;
}

/**
 * Validate and consume an OTP-session token. Returns the associated userId or null.
 * The token is deleted on first use to prevent replay.
 */
export async function consumeOtpSessionToken(token: string): Promise<string | null> {
  if (!token) return null;
  const key = `otp-session:${token}`;
  const userId = await redis.get(key);
  if (!userId) return null;
  await redis.del(key);
  return userId;
}
