interface WindowRecord {
  timestamps: number[];
}

const buckets = new Map<string, WindowRecord>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Simple sliding-window per-client rate limiter to protect upstream free-tier quotas.
 */
export function checkRateLimit(
  clientKey: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const record = buckets.get(clientKey) ?? { timestamps: [] };
  record.timestamps = record.timestamps.filter((t) => t > cutoff);

  if (record.timestamps.length >= maxRequests) {
    const oldest = record.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(clientKey, record);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  record.timestamps.push(now);
  buckets.set(clientKey, record);

  if (buckets.size > 2000) {
    const firstKey = buckets.keys().next().value;
    if (firstKey) buckets.delete(firstKey);
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - record.timestamps.length),
    retryAfterSeconds: 0,
  };
}
