import "server-only";

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Pembatas sederhana per alamat IP di memori server. Cukup untuk menahan
 * pemakaian berlebih pada satu instance; tidak dibagi antar-instance.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const buckets = new Map<string, Bucket>();

  return function isAllowed(key: string) {
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (bucket.count >= limit) return false;

    bucket.count++;
    return true;
  };
}

export function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
