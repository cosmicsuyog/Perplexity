import { createClient } from "redis";

const redis = createClient({
  socket: {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: Number(process.env.REDIS_PORT || 6379),
    connectTimeout: 2000,
    commandTimeout: 2000,
  },
  password: process.env.REDIS_PASSWORD || undefined,
  disableOfflineQueue: true,
});

const logRedisIssue = (err) => {
  const message = err?.message || String(err);
  console.warn(`[redis] ${message}`);
};

redis.on("error", (err) => {
  logRedisIssue(err);
});

redis.on("connect", () => {
  console.log("Redis connected");
});

redis.on("end", () => {
  console.warn("Redis connection closed");
});

const connectRedis = async () => {
  if (!process.env.REDIS_HOST && !process.env.REDIS_URL) {
    return;
  }

  try {
    await redis.connect();
  } catch (err) {
    logRedisIssue(err);
  }
};

connectRedis();

const safeRedis = {
  get isReady() {
    return redis.isReady;
  },
  async get(key) {
    if (!redis.isReady) return null;
    return redis.get(key);
  },
  async set(key, value, ...args) {
    if (!redis.isReady) return null;
    return redis.set(key, value, ...args);
  },
  async del(key) {
    if (!redis.isReady) return null;
    return redis.del(key);
  },
  async exists(key) {
    if (!redis.isReady) return 0;
    return redis.exists(key);
  },
};

export default safeRedis;
