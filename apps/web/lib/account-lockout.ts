import { redisHelpers } from './redis';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_SECONDS = 900;
const LOCKOUT_DURATION_SECONDS = 1800;

function lockoutKey(identifier: string, userType: string) {
  return `lockout:${userType}:${identifier}`;
}

function failedAttemptsKey(identifier: string, userType: string) {
  return `failed_attempts:${userType}:${identifier}`;
}

export async function recordFailedLogin(
  identifier: string,
  userType: string,
): Promise<{ locked: boolean; attemptsRemaining: number; lockoutSeconds: number }> {
  const fKey = failedAttemptsKey(identifier, userType);
  const attempts = await redisHelpers.incr(fKey);
  await redisHelpers.set(fKey, String(attempts), LOCKOUT_WINDOW_SECONDS);

  const attemptsRemaining = Math.max(0, MAX_FAILED_ATTEMPTS - attempts);

  if (attempts >= MAX_FAILED_ATTEMPTS) {
    await redisHelpers.set(lockoutKey(identifier, userType), 'locked', LOCKOUT_DURATION_SECONDS);
    return { locked: true, attemptsRemaining: 0, lockoutSeconds: LOCKOUT_DURATION_SECONDS };
  }

  return { locked: false, attemptsRemaining, lockoutSeconds: 0 };
}

export async function clearFailedLogins(identifier: string, userType: string) {
  await redisHelpers.del(failedAttemptsKey(identifier, userType));
  await redisHelpers.del(lockoutKey(identifier, userType));
}

export async function isLockedOut(
  identifier: string,
  userType: string,
): Promise<{ locked: boolean; secondsRemaining: number }> {
  const locked = await redisHelpers.get(lockoutKey(identifier, userType));
  if (locked) {
    return { locked: true, secondsRemaining: LOCKOUT_DURATION_SECONDS };
  }
  return { locked: false, secondsRemaining: 0 };
}
