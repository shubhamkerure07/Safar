interface CacheEntry<T> {
  value: T;
  storedAtMs: number;
  expiresAtMs: number;
}

/**
 * Lightweight in-memory TTL cache supporting both fresh hits and stale fallback recovery.
 */
export class TtlCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private readonly maxEntries: number;

  constructor(maxEntries = 400) {
    this.maxEntries = maxEntries;
  }

  getFresh<T>(key: string): T | null {
    const entry = this.store.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() > entry.expiresAtMs) return null;
    return entry.value;
  }

  getStale<T>(key: string): { value: T; storedAtMs: number } | null {
    const entry = this.store.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    return { value: entry.value, storedAtMs: entry.storedAtMs };
  }

  set<T>(key: string, value: T, ttlMs: number): void {
    if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey) this.store.delete(oldestKey);
    }
    const now = Date.now();
    this.store.set(key, {
      value,
      storedAtMs: now,
      expiresAtMs: now + ttlMs,
    });
  }
}

export const sharedServerCache = new TtlCache(500);
