import { createClient, RedisClientType } from 'redis';
import { env } from '../config/env';

const globalForRedis = globalThis as unknown as {
  redis: RedisClientType | undefined;
};

const redisUrl = env.redisUri || process.env.REDIS_URI || 'redis://localhost:6379';

export const redis =
  globalForRedis.redis ??
  createClient({
    url: redisUrl,
  });

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis;

// Connect to Redis
redis.on('error', (err) => console.error('Redis Client Error:', err));
redis.on('connect', () => {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Redis Client Connected');
  }
});

let redisConnectPromise: Promise<boolean> | null = null;
let redisUnavailable = false;
const redisMethods = {
  get: redis.get.bind(redis),
  set: redis.set.bind(redis),
  setEx: redis.setEx.bind(redis),
  del: redis.del.bind(redis),
  exists: redis.exists.bind(redis),
  mSet: redis.mSet.bind(redis),
  mGet: redis.mGet.bind(redis),
  incr: redis.incr.bind(redis),
  decr: redis.decr.bind(redis),
  expire: redis.expire.bind(redis),
  ttl: redis.ttl.bind(redis),
  keys: redis.keys.bind(redis),
  quit: redis.quit.bind(redis),
};

async function ensureRedisReady() {
  if (redis.isReady) {
    return true;
  }

  if (redisUnavailable) {
    return false;
  }

  if (!redisConnectPromise) {
    redisConnectPromise = redis
      .connect()
      .then(() => true)
      .catch((error) => {
        redisUnavailable = true;
        console.error('Redis connection unavailable:', error);
        return false;
      })
      .finally(() => {
        redisConnectPromise = null;
      });
  }

  return redisConnectPromise;
}

function isDevFallbackEnabled() {
  return env.nodeEnv !== 'production';
}

async function withRedis<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
  const ready = await ensureRedisReady();

  if (!ready) {
    if (isDevFallbackEnabled()) {
      return fallback;
    }

    throw new Error('Redis is not available');
  }

  try {
    return await operation();
  } catch (error) {
    if (isDevFallbackEnabled()) {
      console.warn('Redis operation failed, using fallback:', error);
      return fallback;
    }

    throw error;
  }
}

const safeRedis = {
  get: (...args: Parameters<typeof redisMethods.get>) => withRedis(() => redisMethods.get(...args), null),
  set: (...args: Parameters<typeof redisMethods.set>) => withRedis(() => redisMethods.set(...args), 'OK'),
  setEx: (...args: Parameters<typeof redisMethods.setEx>) =>
    withRedis(() => redisMethods.setEx(...args), 'OK'),
  del: (...args: Parameters<typeof redisMethods.del>) => withRedis(() => redisMethods.del(...args), 0),
  exists: (...args: Parameters<typeof redisMethods.exists>) =>
    withRedis(() => redisMethods.exists(...args), 0),
  mSet: (...args: Parameters<typeof redisMethods.mSet>) => withRedis(() => redisMethods.mSet(...args), 'OK'),
  mGet: (...args: Parameters<typeof redisMethods.mGet>) => withRedis(() => redisMethods.mGet(...args), []),
  incr: (...args: Parameters<typeof redisMethods.incr>) => withRedis(() => redisMethods.incr(...args), 0),
  decr: (...args: Parameters<typeof redisMethods.decr>) => withRedis(() => redisMethods.decr(...args), 0),
  expire: (...args: Parameters<typeof redisMethods.expire>) =>
    withRedis(() => redisMethods.expire(...args), 0),
  ttl: (...args: Parameters<typeof redisMethods.ttl>) => withRedis(() => redisMethods.ttl(...args), -2),
  keys: (...args: Parameters<typeof redisMethods.keys>) => withRedis(() => redisMethods.keys(...args), []),
  quit: (...args: Parameters<typeof redisMethods.quit>) => withRedis(() => redisMethods.quit(...args), 'OK'),
};

Object.assign(redis, safeRedis);

// Helper functions for common operations
export const redisHelpers = {
  // Set a key with expiration
  async set(key: string, value: string, expirySeconds?: number) {
    if (expirySeconds) {
      await redis.setEx(key, expirySeconds, value);
    } else {
      await redis.set(key, value);
    }
  },

  // Get a key
  async get(key: string) {
    return await redis.get(key);
  },

  // Delete a key
  async del(key: string) {
    await redis.del(key);
  },

  // Set JSON value
  async setJSON(key: string, value: unknown, expirySeconds?: number) {
    const jsonString = JSON.stringify(value);
    if (expirySeconds) {
      await redis.setEx(key, expirySeconds, jsonString);
    } else {
      await redis.set(key, jsonString);
    }
  },

  // Get JSON value
  async getJSON<T>(key: string): Promise<T | null> {
    const value = await redis.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  },

  // Check if key exists
  async exists(key: string) {
    return (await redis.exists(key)) === 1;
  },

  // Set multiple values
  async mset(keyValuePairs: Record<string, string>) {
    const flatArray = Object.entries(keyValuePairs).flat();
    await redis.mSet(flatArray as [string, string, ...string[]]);
  },

  // Get multiple values
  async mget(keys: string[]) {
    return await redis.mGet(keys);
  },

  // Increment a value
  async incr(key: string) {
    return await redis.incr(key);
  },

  // Decrement a value
  async decr(key: string) {
    return await redis.decr(key);
  },

  // Set with expiry only if key doesn't exist
  async setNX(key: string, value: string, expirySeconds?: number) {
    const result = await redis.set(key, value, { NX: true, EX: expirySeconds });
    return result === 'OK';
  },

  // Rate limiting helper
  async checkRateLimit(identifier: string, limit: number, windowSeconds: number) {
    const key = `rate_limit:${identifier}`;
    const current = await redis.incr(key);
    
    if (current === 1) {
      await redis.expire(key, windowSeconds);
    }
    
    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
      reset: await redis.ttl(key),
    };
  },

  // Cache helper with automatic JSON serialization
  async cache<T>(
    key: string,
    fetcher: () => Promise<T>,
    expirySeconds: number = 3600
  ): Promise<T> {
    const cached = await this.getJSON<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await fetcher();
    await this.setJSON(key, value, expirySeconds);
    return value;
  },

  // Invalidate cache pattern
  async invalidatePattern(pattern: string) {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(keys);
    }
  },
};

// Connect function to be called explicitly
export async function connectRedis() {
  await ensureRedisReady();
  return redis;
}

// Disconnect function
export async function disconnectRedis() {
  if (redis.isOpen) {
    await redisMethods.quit();
  }
}
